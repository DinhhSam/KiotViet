const fontFamily = {
  bold: 'Inter-Bold',
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semiBold: 'Inter-SemiBold',

  seven_segment: 'Seven-Segment',
  digital7: 'digital7',
};
export default fontFamily;

export type FontFamily = keyof typeof fontFamily;
