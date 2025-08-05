import { useState, useEffect } from 'react';
import firestore from '@react-native-firebase/firestore';
import COLLECTIONS from '../firebase/collectionNames';

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity?: number;
  total?: number;
  notes?: string;
  discount?: any;
}

export const useRealTimeProducts = (branchId: string | undefined) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!branchId) {
      setError('Không tìm thấy chi nhánh. Vui lòng đăng nhập lại.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // Sử dụng real-time listener
      const productsRef = firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(branchId)
        .collection(COLLECTIONS.PRODUCTS)
        .where('isActive', '==', true);

      const unsubscribe = productsRef.onSnapshot(
        (snapshot) => {
          const productsData: any[] = [];
          snapshot.forEach((doc) => {
            if (doc.exists) {
              productsData.push({
                id: doc.id,
                ...doc.data(),
              });
            }
          });

          const mappedProducts: Product[] = productsData.map((item: any) => ({
            id: item.id,
            name: item.name,
            price: item.sellingPrice || item.importPrice || 0,
            image: item.imgs && item.imgs.length > 0 ? item.imgs[0] : '',
          }));
          
          setProducts(mappedProducts);
          setLoading(false);
          
          if (mappedProducts.length === 0) {
            setError('Không tìm thấy sản phẩm nào cho chi nhánh này.');
          } else {
            setError(null);
          }
        },
        (err) => {
          setError('Không thể tải danh sách sản phẩm. Vui lòng thử lại.');
          setLoading(false);
        }
      );

      // Cleanup function
      return () => {
        unsubscribe();
      };
    } catch (err) {
      setError('Không thể tải danh sách sản phẩm. Vui lòng thử lại.');
      setLoading(false);
    }
  }, [branchId]);

  return { products, loading, error };
}; 