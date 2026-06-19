/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  moduleNameMapper: {
    '^@cto/shared$': '<rootDir>/../../shared/src',
  },
  // PBT 실패 시 seed 재현을 위해 verbose 출력 (PBT-08)
  verbose: true,
};
