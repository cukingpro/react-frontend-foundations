import '@testing-library/jest-dom/vitest';
import 'dotenv/config';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();
});
