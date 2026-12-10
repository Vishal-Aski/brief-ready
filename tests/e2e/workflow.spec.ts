import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.describe('BriefReady Complete E2E User Journey', () => {
  test('completes full brief review workflow, exports, and responsive checks', async ({
    page,
    context,
    browserName,
  }, testInfo) => {
    test.setTimeout(90_000);
    // Grant clipboard permissions where supported (Chromium)
    if (browserName === 'chromium') {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    }

    // 1. Open the website
    await page.goto('/');
    await expect(
      page.getByRole('heading', {
        name: /Turn vague project requests into clear, verified briefs/i,
      })
    ).toBeVisible();

    // Verify no horizontal overflow on initial viewport (desktop & mobile)
    const hasOverflowInitial = await page.evaluate(() => {
      return (
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
      );
    });
    expect(hasOverflowInitial).toBe(false);

    // 2. Load a sample request
    await page
      .getByRole('button', { name: /Try Sample Request/i })
      .first()
      .click();

    const sourceInput = page.getByLabel(/Original Client Request/i);
    await expect(sourceInput).toContainText('build a modern e-commerce website');

    // 3. Submit an analysis
    await page.getByRole('button', { name: /Analyze Request/i }).click();

    // Wait for analysis counts & banner (allows initial Next dev route compile)
    await expect(page.getByTestId('analysis-mode-banner')).toBeVisible({
      timeout: 45_000,
    });

    // 4. Inspect Confirmed items
    await expect(page.getByTestId('count-confirmed')).toHaveText('4');
    await expect(page.getByTestId('requirement-card-R002')).toBeVisible();

    // 5. Inspect Unclear items
    await expect(page.getByTestId('count-unclear')).toHaveText('3');
    await expect(page.getByTestId('requirement-card-R005')).toBeVisible();

    // 6. Inspect Missing information
    await expect(page.getByTestId('count-missing')).toHaveText('6');
    await expect(page.getByTestId('requirement-card-M001')).toContainText(
      'To be confirmed'
    );

    // 7. Click an evidence quotation & 8. Confirm source text highlighting
    await page
      .getByTestId('requirement-card-R002')
      .getByRole('button', { name: /View Source/i })
      .click();

    const activeMark = page.getByTestId('active-source-highlight');
    await expect(activeMark).toBeVisible();
    await expect(activeMark).toHaveText('It should have online payment options');

    // 9. Edit the draft brief
    await page.getByRole('tab', { name: /Draft Project Brief/i }).click();
    const projectNameInput = page.getByLabel(/Project Name/i);
    await expect(projectNameInput).toHaveValue('To be confirmed');
    await projectNameInput.fill('Retail Store E2E Brief');
    await expect(page.getByText('User Edited').first()).toBeVisible();

    // 10. Complete a checklist item
    await page.getByRole('tab', { name: /Deliverables Checklist/i }).click();
    await expect(page.getByTestId('deliverables-progress-label')).toContainText(
      '0 / 6 complete (0%)'
    );
    await page.getByRole('checkbox').first().click();
    await expect(page.getByTestId('deliverables-progress-label')).toContainText(
      '1 / 6 complete'
    );

    // 11. Copy clarification questions
    await page.getByRole('tab', { name: /Client Questions/i }).click();
    await page
      .getByRole('button', { name: /COPY ALL CLIENT QUESTIONS/i })
      .click();
    await expect(
      page.getByText(/All client questions copied to clipboard/i)
    ).toBeVisible();

    if (browserName === 'chromium') {
      const clipboardContent = await page.evaluate(() =>
        navigator.clipboard.readText()
      );
      expect(clipboardContent).toContain('HIGH PRIORITY');
      expect(clipboardContent).toContain('payment gateways');
    }

    // 12. Export Markdown
    const [mdDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Markdown \(\.md\)/i }).click(),
    ]);
    expect(mdDownload.suggestedFilename()).toMatch(/\.md$/);
    const mdPath = await mdDownload.path();
    if (mdPath) {
      const mdText = await readFile(mdPath, 'utf8');
      expect(mdText).toContain('Retail Store E2E Brief');
      expect(mdText).toContain('*(User Edited)*');
    }

    // 13. Export PDF
    const [pdfDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Export PDF/i }).click(),
    ]);
    expect(pdfDownload.suggestedFilename()).toMatch(/\.pdf$/);
    const pdfPath = await pdfDownload.path();
    if (pdfPath) {
      const pdfBuf = await readFile(pdfPath);
      expect(pdfBuf.subarray(0, 7).toString('utf8')).toBe('%PDF-1.');
    }

    // 15. Verify no horizontal overflow after rendering workspace on current viewport (desktop & mobile)
    const hasOverflowWorkspace = await page.evaluate(() => {
      return (
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
      );
    });
    expect(hasOverflowWorkspace).toBe(false);

    // 14. Clear the workspace
    await page.getByRole('button', { name: /Clear Workspace/i }).click();
    await expect(sourceInput).toHaveValue('');
    await expect(page.getByTestId('count-confirmed')).toHaveCount(0);

    // Verify secondary routes load cleanly
    if (testInfo.project.name === 'chromium') {
      await page.goto('/privacy');
      await expect(
        page.getByRole('heading', {
          name: /Privacy & Data Handling Disclosure/i,
        })
      ).toBeVisible();

      await page.goto('/report');
      await expect(
        page.getByRole('heading', {
          name: /BriefReady — Round 2 Project Report/i,
        })
      ).toBeVisible();

      const pdfResponse = await page.request.get(
        '/BriefReady_Round2_Project_Report.pdf'
      );
      expect(pdfResponse.status()).toBe(200);
      const reportPdfBytes = await pdfResponse.body();
      expect(reportPdfBytes.subarray(0, 7).toString('utf8')).toBe('%PDF-1.');
    }
  });
});
