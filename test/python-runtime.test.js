import './workspace.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { resolvePythonExecutable } from '../src/service.js';

test('默认 Python 优先使用 DSH 自带运行时，显式路径与其他命令名原样保留', async () => {
  const folder = await mkdtemp(resolve('.test-output/python-'));
  const python = join(folder, 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'python');
  const executable = process.platform === 'win32' ? join(python, 'python.exe') : join(python, 'bin', 'python3');
  await mkdir(join(executable, '..'), { recursive: true });
  await writeFile(executable, '');
  const env = { DSH_HOME: folder };
  assert.equal(resolvePythonExecutable('python', env, 'C:/nowhere/DeepSeek Harness.exe'), executable);
  assert.equal(resolvePythonExecutable(undefined, env, 'C:/nowhere/DeepSeek Harness.exe'), executable);
  assert.equal(resolvePythonExecutable('C:/Python311/python.exe', env, 'x'), 'C:/Python311/python.exe');
  const empty = join(folder, 'empty');
  await mkdir(empty);
  assert.equal(resolvePythonExecutable('python', { DSH_HOME: empty }, 'C:/nowhere/DeepSeek Harness.exe'), 'python');
  assert.equal(resolvePythonExecutable('py', { DSH_HOME: empty }, 'C:/nowhere/DeepSeek Harness.exe'), 'py');
});
