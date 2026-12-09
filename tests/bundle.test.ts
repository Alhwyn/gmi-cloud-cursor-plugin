import { fileURLToPath } from 'node:url';
import { test, expect } from 'bun:test';
import config from '../mcp.json';
import manifest from '../package.json';

test('committed bundle is up to date', async () => {
  const child = Bun.spawn([process.execPath, 'scripts/bundle.mjs', '--check'], {
    cwd: fileURLToPath(new URL('../', import.meta.url)), stdout: 'inherit', stderr: 'inherit',
  });
  expect(await child.exited).toBe(0);
});

test('portable MCP command targets the packaged standalone executable', async () => {
  const { command, args, env } = config.mcpServers['gmi-cloud'];
  expect(command).toBe('npx');
  expect(args).toContain('--ignore-scripts');
  expect(args).toContain('--package=https://codeload.github.com/Alhwyn/gmi-cloud-cursor-plugin/tar.gz/refs/heads/main');
  const bin = args.at(-1) as keyof typeof manifest.bin;
  expect(args.at(-2)).toBe('--');
  const cwd = fileURLToPath(new URL('../', import.meta.url));
  const pack = Bun.spawn(['npm', 'pack', '--dry-run', '--json', '--ignore-scripts'], {
    cwd, stdout: 'pipe', stderr: 'inherit',
  });
  const [packed] = await new Response(pack.stdout).json();
  expect(await pack.exited).toBe(0);
  expect(packed.files.map(({ path }: { path: string }) => path)).toEqual(
    expect.arrayContaining([manifest.bin[bin], 'bundle/server.mjs']),
  );
  expect(env).toHaveProperty('GMI_CLOUD_API_KEY');

  const smoke = Bun.spawn(['node', 'scripts/smoke.mjs', 'node', manifest.bin[bin]], {
    cwd, stdout: 'inherit', stderr: 'inherit',
  });
  expect(await smoke.exited).toBe(0);
});
