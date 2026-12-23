import {
  type RunTestsResponse,
  toRunResult,
} from './online-compiler-runner.js';

// Shaped like OnlineCompiler's run-tests answers: tests after the first failure come back as "skipped".
function response(fields: Partial<RunTestsResponse>): RunTestsResponse {
  return {
    verdict: 'accepted',
    passed: 3,
    total: 3,
    compile_error: null,
    tests: [
      { verdict: 'accepted', output: '[0,1]', error: '' },
      { verdict: 'accepted', output: '[1,2]', error: '' },
      { verdict: 'accepted', output: '[0,1]', error: '' },
    ],
    ...fields,
  };
}

describe('toRunResult', () => {
  it('reports no failing test when every test passes', () => {
    expect(toRunResult(response({})).failedTest).toBeNull();
  });

  it("reports the first failing test with the function's answer and the user's prints", () => {
    const result = toRunResult(
      response({
        verdict: 'wrong_answer',
        passed: 1,
        tests: [
          { verdict: 'accepted', output: '[0,1]', error: '' },
          { verdict: 'wrong_answer', output: '[2,1]', error: 'checking 3\n' },
          { verdict: 'skipped' },
        ],
      }),
    );

    expect(result).toMatchObject({ verdict: 'wrong_answer', passedCount: 1 });
    expect(result.failedTest).toEqual({
      position: 2,
      output: '[2,1]',
      printed: 'checking 3\n',
    });
  });

  it("keeps a crash's stderr in the error message only, not in printed as well", () => {
    const result = toRunResult(
      response({
        verdict: 'runtime_error',
        passed: 0,
        tests: [
          {
            verdict: 'runtime_error',
            output: '',
            error: 'TypeError: nums is undefined',
          },
          { verdict: 'skipped' },
          { verdict: 'skipped' },
        ],
      }),
    );

    expect(result.errorMessage).toBe('TypeError: nums is undefined');
    expect(result.failedTest).toEqual({
      position: 1,
      output: null,
      printed: null,
    });
  });

  it('reports no failing test for a compilation error, because no test ran', () => {
    const result = toRunResult(
      response({
        verdict: 'compilation_error',
        passed: 0,
        compile_error: "SyntaxError: Unexpected token '}'",
        tests: [
          { verdict: 'skipped' },
          { verdict: 'skipped' },
          { verdict: 'skipped' },
        ],
      }),
    );

    expect(result.verdict).toBe('runtime_error');
    expect(result.errorMessage).toBe("SyntaxError: Unexpected token '}'");
    expect(result.failedTest).toBeNull();
  });
});
