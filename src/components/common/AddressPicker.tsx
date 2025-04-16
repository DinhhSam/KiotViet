import React, { useState, useEffect, Dispatch, SetStateAction } from 'react';
import DropDownPicker, { DropDownPickerProps } from 'react-native-dropdown-picker';
import { Text } from '@components/base/Text';
import { Block } from '@components/base/Block';
import addressData from '../../data/address-data.json';
import clsx from 'clsx';
import { cssInterop } from 'nativewind';

cssInterop(DropDownPicker, {
  className: 'style',
  dropDownContainerClassName: 'dropDownContainerStyle',
  textClassName: 'textStyle',
});

interface Ward {
  Code: string;
  Name: string;
}

interface District {
  Code: string;
  Name: string;
  Ward: Ward[];
}

interface AddressPickerProps {
  onChange?: (data: { province: string; district: string; ward: string }) => void;
  externalDropdownControl?: {
    openProvince: boolean;
    setOpenProvince: Dispatch<SetStateAction<boolean>>;
    openDistrict: boolean;
    setOpenDistrict: Dispatch<SetStateAction<boolean>>;
    openWard: boolean;
    setOpenWard: Dispatch<SetStateAction<boolean>>;
  };
}

const sharedProps = {
  listMode: 'MODAL' as const,
  modalProps: {
    animationType: 'slide',
    presentationStyle: 'formSheet',
  },
  modalContentContainerStyle: {
    paddingBottom: 40,
    backgroundColor: 'white',
  },
};

const Dropdown = ({
  open,
  value,
  items,
  setOpen,
  setValue,
  setItems,
  placeholder,
  disabled,
  zIndex,
  zIndexInverse,
  searchPlaceholder,
}: {
  open: boolean;
  value: string;
  items: { label: string; value: string }[];
  setOpen: Dispatch<SetStateAction<boolean>>;
  setValue: Dispatch<SetStateAction<string>>;
  setItems: Dispatch<SetStateAction<{ label: string; value: string }[]>>;
  placeholder: string;
  searchPlaceholder: string;
  disabled: boolean;
  zIndex: number;
  zIndexInverse: number;
}) => (
<DropDownPicker
  open={open}
  value={value}
  items={items}
  setOpen={setOpen}
  setValue={setValue}
  setItems={setItems}
  placeholder={placeholder}
  searchable
  searchPlaceholder={searchPlaceholder}
  disabled={disabled}
  zIndex={zIndex}
  zIndexInverse={zIndexInverse}
  className={`h-12 rounded-lg px-3 border ${
    disabled ? 'bg-gray-100 border-gray-200 text-gray-400' : 'bg-white border-gray-300 text-black'
  }`}
  dropDownContainerClassName="border border-gray-300 bg-white rounded-lg"
  textClassName={disabled ? 'text-gray-400' : 'text-black'}
  {...(sharedProps as any)}
/> as any

);

export const AddressPicker = ({ onChange, externalDropdownControl }: AddressPickerProps) => {
  const [localOpenProvince, setLocalOpenProvince] = useState(false);
  const [localOpenDistrict, setLocalOpenDistrict] = useState(false);
  const [localOpenWard, setLocalOpenWard] = useState(false);

  const openProvince = externalDropdownControl?.openProvince ?? localOpenProvince;
  const setOpenProvince = externalDropdownControl?.setOpenProvince ?? setLocalOpenProvince;
  const openDistrict = externalDropdownControl?.openDistrict ?? localOpenDistrict;
  const setOpenDistrict = externalDropdownControl?.setOpenDistrict ?? setLocalOpenDistrict;
  const openWard = externalDropdownControl?.openWard ?? localOpenWard;
  const setOpenWard = externalDropdownControl?.setOpenWard ?? setLocalOpenWard;

  const [provinceCode, setProvinceCode] = useState('');
  const [districtCode, setDistrictCode] = useState('');
  const [wardCode, setWardCode] = useState('');

  const [districts, setDistricts] = useState<District[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);

  const [provinceItems, setProvinceItems] = useState<{ label: string; value: string }[]>([]);
  const [districtItems, setDistrictItems] = useState<{ label: string; value: string }[]>([]);
  const [wardItems, setWardItems] = useState<{ label: string; value: string }[]>([]);

  useEffect(() => {
    const mapped = addressData.map((p) => ({ label: p.Name, value: p.Code }));
    setProvinceItems(mapped);
  }, []);

  useEffect(() => {
    if (provinceCode) {
      const selected = addressData.find((p) => p.Code === provinceCode);
      const mapped = selected?.District.map((d) => ({
        label: /^[0-9]+$/.test(d.Name) ? `Quận ${d.Name}` : d.Name,
        value: d.Code,
      })) || [];
      setDistricts((selected?.District || []) as District[]);
      setDistrictItems(mapped);
      setDistrictCode('');
      setWardCode('');
      setWardItems([]);
    }
  }, [provinceCode]);

  useEffect(() => {
    if (districtCode) {
      const selected = districts.find((d) => d.Code === districtCode);
      const mapped = selected?.Ward.map((w) => ({ label: w.Name, value: w.Code })) || [];
      setWards((selected?.Ward || []) as Ward[]);
      setWardItems(mapped);
      setWardCode('');
    }
  }, [districtCode]);

  useEffect(() => {
    if (provinceCode && districtCode && wardCode && onChange) {
      const selectedProvince = provinceItems.find((p) => p.value === provinceCode)?.label || '';
      const selectedDistrict = districtItems.find((d) => d.value === districtCode)?.label || '';
      const selectedWard = wardItems.find((w) => w.value === wardCode)?.label || '';
      onChange({ province: selectedProvince, district: selectedDistrict, ward: selectedWard });
    }
  }, [provinceCode, districtCode, wardCode]);

  return (
    <>
      <Block className="mb-3 z-[3000]">
        <Text type="semiBold14" className="mb-1">Tỉnh / Thành phố</Text>
        <Dropdown
          open={openProvince}
          value={provinceCode}
          items={provinceItems}
          setOpen={setOpenProvince}
          setValue={setProvinceCode}
          setItems={setProvinceItems}
          placeholder="Chọn tỉnh/thành"
          searchPlaceholder="Tìm tỉnh hoặc thành phố..."
          disabled={false}
          zIndex={3000}
          zIndexInverse={1000}
        />
      </Block>

      <Block className="mb-3 z-[2000]">
        <Text type="semiBold14" className="mb-1">Quận / Huyện</Text>
        <Dropdown
          open={openDistrict}
          value={districtCode}
          items={districtItems}
          setOpen={setOpenDistrict}
          setValue={setDistrictCode}
          setItems={setDistrictItems}
          placeholder="Chọn quận/huyện"
          searchPlaceholder="Tìm quận hoặc huyện..."
          disabled={!provinceCode}
          zIndex={2000}
          zIndexInverse={2000}
        />
      </Block>

      <Block className="z-[1000]">
        <Text type="semiBold14" className="mb-1">Phường / Xã</Text>
        <Dropdown
          open={openWard}
          value={wardCode}
          items={wardItems}
          setOpen={setOpenWard}
          setValue={setWardCode}
          setItems={setWardItems}
          placeholder="Chọn phường/xã"
          searchPlaceholder="Tìm phường hoặc xã..."
          disabled={!districtCode}
          zIndex={1000}
          zIndexInverse={3000}
        />
      </Block>
    </>
  );
};

export default AddressPicker;
