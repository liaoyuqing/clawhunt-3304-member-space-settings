import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';
import { server } from '../mocks/server';
import { resetMockState } from '../mocks/handlers';
import { resetSettingsRegistry } from '../settings/registry';
import { registerBuiltinSections } from '../settings/builtins';
import { registerBuiltinCommands, resetCommands } from '../commands/registry';

// jsdom lacks these browser APIs that TDesign components may touch.
class ResizeObserverStub {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

if (!('ResizeObserver' in globalThis)) {
  (globalThis as unknown as { ResizeObserver: typeof ResizeObserverStub }).ResizeObserver = ResizeObserverStub;
}

if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

if (typeof window !== 'undefined') {
  window.HTMLElement.prototype.scrollIntoView = () => {};
}

// jsdom runs without an origin; Node's fetch rejects relative URLs. Resolve them
// against a fixed origin so MSW can match "*/api/..." handlers.
const nodeFetch = globalThis.fetch;
globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
  if (typeof input === 'string' && input.startsWith('/')) {
    return nodeFetch(new URL(input, 'http://localhost:3000'), init);
  }
  return nodeFetch(input as RequestInfo, init);
}) as typeof fetch;

beforeAll(() => server.listen());

beforeEach(() => {
  resetMockState();
  resetSettingsRegistry();
  registerBuiltinSections();
  resetCommands();
  registerBuiltinCommands();
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
});

afterAll(() => server.close());
