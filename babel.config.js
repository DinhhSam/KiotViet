module.exports = function (api) {
  api.cache(true);
  const plugins = [
    [
      'module-resolver',
      {
        root: ['./src'],
        extensions: ['.ts', '.tsx', '.js', '.json'],
        alias: {
          '@components': './src/components',
          '@hooks': './src/hooks',
          '@navigation': './src/navigation',
          '@utils': './src/utils',
          '@reduxs': './src/reduxs',
          '@themes': './src/themes',
          '@config': './src/config',
          '@services': './src/services',
          '@screens': './src/screens',
        },
      },
    ],
  ];

  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],

    plugins,
    env: {
      production: {
        plugins: ['transform-remove-console'],
      },
    },
  };
};
