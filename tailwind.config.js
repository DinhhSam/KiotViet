/** @type {import('tailwindcss').Config} */

module.exports = {
  content: ['./App.{js,ts,tsx}', './components/**/*.{js,ts,tsx}', './src/**/*.{js,ts,tsx}'],

  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontSize: {
        xxxs: ['8px', '12px'],
        xxs: ['10px', '14px'],
        xs: ['12px', '16px'],
        sm: ['14px', '20px'],
        base: ['16px', '24px'],
        lg: ['18px', '28px'],
        xl: ['20px', '30px'],
        '2xl': ['24px', '32px'],
        '3xl': ['30px', '36px'],
        '4xl': ['36px', '42px'],
        '5xl': ['48px', '56px'],
        '6xl': ['64px', '72px'],
      },
      colors: {
        backdrop: 'rgba(16, 24, 40, 0.2)',
      },
      fontFamily: {
        seven_segment: ['Seven-Segment', 'sans-serif'],
        inter_bold: ['Inter-Bold', 'sans-serif'],
        inter_medium: ['Inter-Medium', 'sans-serif'],
        inter_regular: ['Inter-Regular', 'sans-serif'],
        inter_semibold: ['Inter-SemiBold', 'sans-serif'],
      },
      screens: {
        sm: '400px',
        md: '600px',
        lg: '900px',
        xl: '1200px',
      },
    },
  },
  plugins: [],
};
