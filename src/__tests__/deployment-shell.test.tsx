// Runtime validation coverage for the Vercel portal shell and employee letterhead.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "../App";
import { OfficialDocumentLetterhead } from "../employee/portal-ui";

describe("Vercel portal shell", () => {
  it("renders the admin and employee portal controls beside the system title", () => {
    const markup = renderToStaticMarkup(<App />);

    expect(markup).toContain("SLTMOBITEL Quarters Management System");
    expect(markup).toContain('aria-label="Admin Portal"');
    expect(markup).toContain('aria-label="Employee Portal"');
  });

  it("renders the employee document with the SLTMOBITEL letterhead", () => {
    const markup = renderToStaticMarkup(
      <OfficialDocumentLetterhead title="Test Report" refNo="QMS-TEST-01" dateStr="2026-12-31">
        <p>Report content</p>
      </OfficialDocumentLetterhead>,
    );

    expect(markup).toContain('src="/sltmobitel-logo.webp"');
    expect(markup).toContain("SRI LANKA TELECOM PLC");
    expect(markup).toContain("Ref: QMS-TEST-01");
  });
});
