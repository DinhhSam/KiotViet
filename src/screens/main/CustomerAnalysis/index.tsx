import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import CustomerAnalysisHeader from './components/CustomerAnalysisHeader';
import CustomerByDateTable from './components/CustomerByDateTable';
import CustomerReportTemplate from './components/CustomerReportTemplate';
import ExportCustomerPDFButton from './components/ExportCustomerPDFButton';
import Featureln from '../../../components/common/FeatureInProgress';
const CustomerAnalysis = () => {
  const [tableData, setTableData] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const reportInfo = {
    createdAt: '01/05/2025',
    fromDate: '29/04/2025',
    toDate: '01/05/2025',
    branch: 'THUẬN TÍN',
  };

  return ( 
    <Featureln />
    // <ScrollView className="bg-gray-100">
    //   <CustomerAnalysisHeader />

    //   <CustomerReportTemplate info={reportInfo}>
    //     <CustomerByDateTable
    //       onDataChange={(data) => setTableData(data)}
    //       onStateChange={({ selectedCustomer }) => setSelectedCustomer(selectedCustomer)}
    //     />
    //   </CustomerReportTemplate>

    //   <ExportCustomerPDFButton
    //     data={tableData}
    //     reportInfo={reportInfo}
    //     selectedCustomer={selectedCustomer}
    //   />
    // </ScrollView>
  );
};

export default CustomerAnalysis;
