module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-jasmine-html-reporter'),
      require('karma-coverage')
    ],
    
    exclude: [
      'src/app/components/herramientas/**/*.spec.ts',
      'src/app/components/materiales/**/*.spec.ts',
      'src/app/components/soporte/**/*.spec.ts',
      'src/app/components/tickets/**/*.spec.ts',
    ],

    client: {
      jasmine: {
        random: true
      },
      clearContext: false
    },
    
    coverageReporter: {
      dir: require('path').join(__dirname, './coverage/frontend'),
      subdir: '.',
      reporters: [
        { type: 'html' },
        { type: 'lcovonly', file: 'lcov.info' },
        { type: 'text-summary' }
      ],
      coveragePathIgnorePatterns: [
        'src/app/components/herramientas/',
        'src/app/components/materiales/',
        'src/app/components/soporte/',
        'src/app/components/tickets/'
      ],
    }
  });
};