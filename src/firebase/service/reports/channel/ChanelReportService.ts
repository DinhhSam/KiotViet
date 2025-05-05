import { collection, getDocs, query, Timestamp, where } from '@react-native-firebase/firestore';
import { db } from 'firebase/config/firebase';
import { DiscountType, Receipt, ReceiptStatus } from 'firebase/types/receipt';
import { SalesChannel, SalesChannelReportConcern, ChannelReportFilters, SalesByChannelReport, ProfitByChannelReport } from './type';

class ChannelReportService {
  // Xây dựng truy vấn Firestore
  private buildQuery(path: string, queryParams: { field: string; operator: any; value: any }[]) {
    if (!path || !queryParams) {
      throw new Error('Invalid query parameters');
    }

    const base = collection(db, path);
    const constraints = queryParams.map(({ field, operator, value }) => where(field, operator, value));
    return query(base, ...constraints);
  }

  // Chia nhỏ mảng thành các nhóm tối đa 10 phần tử (giới hạn của Firestore cho toán tử "in")
  private chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  // Chuẩn hóa bộ lọc và tạo query params
  private getQueryParams(filters: ChannelReportFilters): {
    queryParams: { field: string; operator: string; value: any }[];
    startDate: Date;
    endDate: Date;
  } {
    if (!filters?.startDate || !filters?.endDate) {
      throw new Error('Start date and end date are required');
    }

    const { startDate, endDate } = filters;

    const normalizedStartDate = new Date(startDate.toISOString());
    const normalizedEndDate = new Date(endDate.toISOString());
    normalizedEndDate.setUTCHours(23, 59, 59, 999);

    const queryParams: { field: string; operator: string; value: any }[] = [
      { field: 'createdAt', operator: '>=', value: Timestamp.fromDate(normalizedStartDate) },
      { field: 'createdAt', operator: '<=', value: Timestamp.fromDate(normalizedEndDate) },
    ];

    // Thêm các bộ lọc bổ sung nếu có
    if (filters.chanelId) {
      queryParams.push({ field: 'chanelId', operator: '==', value: filters.chanelId });
    }

    return { queryParams, startDate: normalizedStartDate, endDate: normalizedEndDate };
  }

  // Lấy danh sách kênh bán hàng hợp lệ từ channelSales
  private async getValidChannels(branchId: string): Promise<any[]> {
    const channelSalesSnap = await getDocs(collection(db, `channelSales/${branchId}/channelSales`));
    const validChannels: any[] = [];
    console.log('channelSalesSnap.docs', channelSalesSnap.docs.length);
    
    for (const doc of channelSalesSnap.docs) {
      const data = doc.data();

      if (data.name && (Object.values(SalesChannel) as string[]).includes(data.name)) {
        validChannels.push(data);
      }
    }
    
    return validChannels;
  }

  // Phương thức chính để lấy báo cáo
  async getChannelSalesReport(filters: ChannelReportFilters): Promise<SalesByChannelReport[] | ProfitByChannelReport[]> {
    if (!filters?.branchId || !filters?.concern) {
      throw new Error('Branch ID and concern are required');
    }

    const { queryParams } = this.getQueryParams(filters);
    const { branchId, concern } = filters;

    try {
      switch (concern) {
        case SalesChannelReportConcern.SALES_BY_CHANNEL:
          return await this.getSalesByChannelReport(branchId, queryParams, filters);
        case SalesChannelReportConcern.PROFIT_BY_CHANNEL:
          return await this.getProfitByChannelReport(branchId, queryParams, filters);
        default:
          throw new Error('Invalid report concern');
      }
    } catch (error) {
      console.error(`Error fetching report for ${concern}:`, error);
      throw new Error(`Failed to fetch report: ${error}`);
    }
  }

  // Báo cáo bán hàng theo kênh
  private async getSalesByChannelReport(branchId: string, queryParams: { field: string; operator: string; value: any }[], filters: ChannelReportFilters): Promise<SalesByChannelReport[]> {
    // Lấy danh sách kênh bán hàng hợp lệ
    const validChannels = await this.getValidChannels(branchId);

    // Lấy dữ liệu bán hàng (status == 'paid')
    const saleQueryParams = [
      ...queryParams,
      { field: 'status', operator: '==', value: ReceiptStatus.PAID },
    ];
    const receipts: Receipt[] = [];
    const receiptSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, saleQueryParams));
    
    for (const doc of receiptSnap.docs) {
      const receipt = doc.data() as Receipt;
      // Áp dụng bộ lọc bổ sung (Hàng hóa, Loại hàng, Thương hiệu, Nhóm hàng, Nguồn bán)
      if (filters.productId && !receipt.items?.some(item => item.productId === filters.productId)) continue;
      if (filters.categoryId || filters.brandId || filters.groupId || filters.sourceId) {
        let match = true;
        for (const item of receipt.items || []) {
          const productSnap = await getDocs(this.buildQuery(`products/${branchId}/products`, [
            { field: 'id', operator: '==', value: item.productId },
          ]));
          const product = productSnap.docs[0]?.data();
          if (!product) continue;
          if (filters.categoryId && product.categoryId !== filters.categoryId) match = false;
          if (filters.brandId && product.brandId !== filters.brandId) match = false;
          if (filters.groupId && product.groupId !== filters.groupId) match = false;
          if (filters.sourceId && product.sourceId !== filters.sourceId) match = false;
          if (!match) break;
        }
        if (!match) continue;
      }
      receipts.push({ ...receipt, id: doc.id });
    }

    const channelMap: { [key in SalesChannel]?: SalesByChannelReport } = {};

    // Xử lý doanh thu từ bán hàng
    for (const receipt of receipts) {
      const channel = validChannels.map(channel => channel._id).includes(receipt.chanelId)
        ? (validChannels.find(channel => channel._id === receipt.chanelId)?.name as SalesChannel)
        : SalesChannel.UNKNOWN;

      if (!channelMap[channel]) {
        channelMap[channel] = {
          channel,
          revenue: 0,
          returnAmount: 0,
          netRevenue: 0,
        };
      }
      channelMap[channel]!.revenue += Math.max(0, receipt.paymentInfo.total || 0);
    }

    // Lấy dữ liệu trả hàng (status == 'returned')
    const returnQueryParams = [
      ...queryParams,
      { field: 'status', operator: '==', value: ReceiptStatus.RETURNED },
    ];
    const returnsSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, returnQueryParams));
    const returns: Receipt[] = [];
    for (const doc of returnsSnap.docs) {
      const returnData = doc.data() as Receipt;
      // Áp dụng bộ lọc bổ sung cho trả hàng
      if (filters.productId && !returnData.items?.some(item => item.productId === filters.productId)) continue;
      if (filters.categoryId || filters.brandId || filters.groupId || filters.sourceId) {
        let match = true;
        for (const item of returnData.items || []) {
          const productSnap = await getDocs(this.buildQuery(`products/${branchId}/products`, [
            { field: 'id', operator: '==', value: item.productId },
          ]));
          const product = productSnap.docs[0]?.data();
          if (!product) continue;
          if (filters.categoryId && product.categoryId !== filters.categoryId) match = false;
          if (filters.brandId && product.brandId !== filters.brandId) match = false;
          if (filters.groupId && product.groupId !== filters.groupId) match = false;
          if (filters.sourceId && product.sourceId !== filters.sourceId) match = false;
          if (!match) break;
        }
        if (!match) continue;
      }
      returns.push({ ...returnData, id: doc.id });
    }

    // Xử lý số tiền trả hàng
    for (const returnData of returns) {
      const channel = validChannels.map(channel => channel._id).includes(returnData.chanelId)
        ? (validChannels.find(channel => channel._id === returnData.chanelId)?.name as SalesChannel)
        : SalesChannel.UNKNOWN;

      if (channelMap[channel]) {
        channelMap[channel]!.returnAmount += Math.max(0, returnData.paymentInfo.total || 0);
      }
    }

    // Tính doanh thu thuần
    Object.values(channelMap).forEach(channelEntry => {
      if (channelEntry) {
        channelEntry.netRevenue = channelEntry.revenue - channelEntry.returnAmount;
      }
    });

    return Object.values(channelMap).filter((entry): entry is SalesByChannelReport => entry !== undefined);
  }

  // Báo cáo lợi nhuận theo kênh
  private async getProfitByChannelReport(branchId: string, queryParams: { field: string; operator: string; value: any }[], filters: ChannelReportFilters): Promise<ProfitByChannelReport[]> {
    // Lấy danh sách kênh bán hàng hợp lệ
    const validChannels = await this.getValidChannels(branchId);

    // Lấy dữ liệu bán hàng (status == 'paid')
    const saleQueryParams = [
      ...queryParams,
      { field: 'status', operator: '==', value: ReceiptStatus.PAID },
    ];
    const receipts: Receipt[] = [];
    const receiptSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, saleQueryParams));
    console.log('receiptSnap.docs', receiptSnap.docs.length);
    
    for (const doc of receiptSnap.docs) {
      const receipt = doc.data() as Receipt;
      // Áp dụng bộ lọc bổ sung (Hàng hóa, Loại hàng, Thương hiệu, Nhóm hàng, Nguồn bán)
      if (filters.productId && !receipt.items?.some(item => item.productId === filters.productId)) continue;
      if (filters.categoryId || filters.brandId || filters.groupId || filters.sourceId) {
        let match = true;
        for (const item of receipt.items || []) {
          const productSnap = await getDocs(this.buildQuery(`products/${branchId}/products`, [
            { field: 'id', operator: '==', value: item.productId },
          ]));
          const product = productSnap.docs[0]?.data();
          if (!product) continue;
          if (filters.categoryId && product.categoryId !== filters.categoryId) match = false;
          if (filters.brandId && product.brandId !== filters.brandId) match = false;
          if (filters.groupId && product.groupId !== filters.groupId) match = false;
          if (filters.sourceId && product.sourceId !== filters.sourceId) match = false;
          if (!match) break;
        }
        if (!match) continue;
      }
      receipts.push({ ...receipt, id: doc.id });
    }

    const channelMap: { [key in SalesChannel]?: ProfitByChannelReport } = {};

    // Xử lý dữ liệu bán hàng
    for (const receipt of receipts) {
      const channelMapName = validChannels.reduce((map, channel) => {
        map[channel._id] = channel.name;
        return map;
      }, {} as Record<string, string>);    

      const channel = validChannels.map(channel => channel._id).includes(receipt.chanelId)      
        ? (channelMapName[receipt.chanelId] as SalesChannel)
        : SalesChannel.UNKNOWN;

      if (!channelMap[channel]) {
        channelMap[channel] = {
          channel,
          totalAmount: 0,
          totalDiscount: 0,
          totalRevenue: 0,
          totalCOGS: 0,
          grossProfit: 0,
          returnFee: 0,
        };
      }

      let totalAmount = 0;
      for (const item of receipt.items || []) {
        let itemPriceBeforeDiscount = item.totalPrice;
        if (item.discount) {
          const discountValue = Math.max(0, item.discount.value || 0);
          if (item.discount.type === DiscountType.PERCENTANCE) {
            const discountPercentage = Math.min(Math.max(discountValue, 0), 100);
            if (discountPercentage < 100) {
              itemPriceBeforeDiscount = item.totalPrice / (1 - discountPercentage / 100);
            }
          } else if (item.discount.type === DiscountType.VND) {
            itemPriceBeforeDiscount = item.totalPrice + discountValue;
          }
        }
        totalAmount += Math.max(0, itemPriceBeforeDiscount);
      }

      let totalDiscount = 0;
      if (receipt.paymentInfo.discount) {
        const discountValue = Math.max(0, receipt.paymentInfo.discount.value || 0);
        if (receipt.paymentInfo.discount.type === DiscountType.PERCENTANCE) {
          const discountPercentage = Math.min(Math.max(discountValue, 0), 100);
          totalDiscount = (totalAmount * discountPercentage) / 100;
        } else if (receipt.paymentInfo.discount.type === DiscountType.VND) {
          totalDiscount = discountValue;
        }
      }

      channelMap[channel]!.totalAmount += totalAmount;
      channelMap[channel]!.totalDiscount += totalDiscount;
      channelMap[channel]!.totalRevenue += Math.max(0, receipt.paymentInfo.total || 0);

      for (const item of receipt.items || []) {
        const productSnap = await getDocs(this.buildQuery(`products/${branchId}/products`, [
          { field: 'id', operator: '==', value: item.productId },
        ]));
        const product = productSnap.docs[0]?.data();
        if (product) {
          channelMap[channel]!.totalCOGS += (product.costPrice || 0) * (item.quantity || 0);
        }
      }

      channelMap[channel]!.grossProfit = channelMap[channel]!.totalRevenue - channelMap[channel]!.totalCOGS;
    }

    // Lấy dữ liệu trả hàng (status == 'returned')
    const returnQueryParams = [
      ...queryParams,
      { field: 'status', operator: '==', value: ReceiptStatus.RETURNED },
    ];
    const returnsSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, returnQueryParams));
    const returns: Receipt[] = [];
    for (const doc of returnsSnap.docs) {
      const returnData = doc.data() as Receipt;
      // Áp dụng bộ lọc bổ sung cho trả hàng
      if (filters.productId && !returnData.items?.some(item => item.productId === filters.productId)) continue;
      if (filters.categoryId || filters.brandId || filters.groupId || filters.sourceId) {
        let match = true;
        for (const item of returnData.items || []) {
          const productSnap = await getDocs(this.buildQuery(`products/${branchId}/products`, [
            { field: 'id', operator: '==', value: item.productId },
          ]));
          const product = productSnap.docs[0]?.data();
          if (!product) continue;
          if (filters.categoryId && product.categoryId !== filters.categoryId) match = false;
          if (filters.brandId && product.brandId !== filters.brandId) match = false;
          if (filters.groupId && product.groupId !== filters.groupId) match = false;
          if (filters.sourceId && product.sourceId !== filters.sourceId) match = false;
          if (!match) break;
        }
        if (!match) continue;
      }
      returns.push({ ...returnData, id: doc.id });
    }

    // Xử lý phí trả hàng
    for (const returnData of returns) {
      const channel = validChannels.map(channel => channel._id).includes(returnData.chanelId)
        ? (validChannels.find(channel => channel._id === returnData.chanelId)?.name as SalesChannel)
        : SalesChannel.UNKNOWN;

      if (channelMap[channel]) {
        // Tính tổng giá trị trả hàng để làm phí trả hàng
        let totalReturnAmount = 0;
        for (const item of returnData.items || []) {
          totalReturnAmount += item.totalPrice || 0;
        }
        channelMap[channel]!.returnFee += totalReturnAmount;
        // Điều chỉnh grossProfit
        channelMap[channel]!.grossProfit -= totalReturnAmount;
      }
    }

    return Object.values(channelMap).filter((entry): entry is ProfitByChannelReport => entry !== undefined);
  }
}

export default new ChannelReportService();