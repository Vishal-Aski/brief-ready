import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  DEMO_SAMPLE_EXTRACTION,
  SAMPLE_CLIENT_REQUEST,
} from '@/lib/ai/demoFallback';
import { normalizeAnalysisResult } from '@/lib/validation/response';
import { Workspace } from '@/components/Workspace';

describe('Full Pipeline Integration — Raw Request to Interactive UI', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('runs complete analysis workflow, source highlighting, brief editing, checklist, and clear workspace', async () => {
    const sampleNormalized = normalizeAnalysisResult(
      SAMPLE_CLIENT_REQUEST,
      DEMO_SAMPLE_EXTRACTION,
      {
        mode: 'demo_sample',
        modelName: null,
        providerConfigured: false,
        notice: 'Demo Mode active for verification test.',
      }
    );

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
      if (String(url).includes('/api/health')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              status: 'ok',
              providerConfigured: false,
              model: null,
            }),
            { status: 200 }
          )
        );
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({ ok: true, result: sampleNormalized }),
          { status: 200 }
        )
      );
    });

    // jsdom lacks scrollIntoView by default
    Element.prototype.scrollIntoView = vi.fn();

    render(<Workspace />);

    // 1. Load sample request
    const trySampleButtons = screen.getAllByRole('button', {
      name: /Try Sample Request/i,
    });
    expect(trySampleButtons[0]).toBeDefined();
    fireEvent.click(trySampleButtons[0]!);

    const textarea = screen.getByLabelText(
      /Original Client Request/i
    ) as HTMLTextAreaElement;
    expect(textarea.value).toBe(SAMPLE_CLIENT_REQUEST);

    // 2. Analyze Request
    const analyzeButton = screen.getByRole('button', {
      name: /Analyze Request/i,
    });
    fireEvent.click(analyzeButton);

    await waitFor(() => {
      expect(screen.getByTestId('count-confirmed')).toHaveTextContent('4');
    });
    expect(fetchMock).toHaveBeenCalled();

    // 3. Click "View Source" on Confirmed item R002 -> highlights exact text
    const cardR002 = screen.getByTestId('requirement-card-R002');
    const viewSourceBtn = cardR002.querySelector('button');
    expect(viewSourceBtn).not.toBeNull();
    fireEvent.click(viewSourceBtn!);

    const highlightMark = screen.getByTestId('active-source-highlight');
    expect(highlightMark).toHaveTextContent('It should have online payment options');

    // 4. Switch to Draft Project Brief tab and edit an overview field
    fireEvent.click(
      screen.getByRole('tab', { name: /Draft Project Brief/i })
    );
    const projectNameInput = screen.getByLabelText(
      /Project Name/i
    ) as HTMLInputElement;
    expect(projectNameInput.value).toBe('To be confirmed');
    fireEvent.change(projectNameInput, {
      target: { value: 'Retail Storefront Revamp' },
    });
    expect(screen.getAllByText('User Edited').length).toBeGreaterThanOrEqual(1);

    // 5. Switch to Deliverables Checklist tab and complete an item
    fireEvent.click(
      screen.getByRole('tab', { name: /Deliverables Checklist/i })
    );
    const firstCheckbox = screen.getAllByRole('checkbox')[0]!;
    fireEvent.click(firstCheckbox);
    expect(screen.getByTestId('deliverables-progress-label')).toHaveTextContent(
      '1 / 6 complete'
    );

    // 6. Clear workspace
    const clearWorkspaceBtn = screen.getByRole('button', {
      name: /Clear Workspace/i,
    });
    fireEvent.click(clearWorkspaceBtn);
    expect(textarea.value).toBe('');
    expect(screen.queryByTestId('count-confirmed')).toBeNull();
  });
});
