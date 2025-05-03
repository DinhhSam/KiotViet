import React from 'react';


export type Transaction = {
  id: string;
  voucherCode: string;          
  time: string;                 
  createdTime?: string;         
  creator?: string;             
  employee?: string;            
  branch?: string;              
  transactionType: string;     
  accountName?: string;      
  accountNumber?: string;       
  partnerCode?: string;         
  partner?: string;          
  phone?: string;               
  address?: string;            
  amount: number;             
  transferContent?: string;     
  notes?: string;           
  ledgerType?: string;          
  status?: string;              

};


export type Column = {
  key: string;
  title: string | React.ReactNode;
  render?: (val: any, row: Transaction) => React.ReactNode; 
  width?: number;
};