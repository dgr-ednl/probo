// Copyright (c) 2026 Probo Inc <hello@probo.com>.
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in
// all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

import { useCallback, useEffect, useState } from "react";
import { graphql } from "react-relay";

import type { useExportDocumentPdfLiveMutation } from "#/__generated__/core/useExportDocumentPdfLiveMutation.graphql";
import type { useExportDocumentPdfMutation } from "#/__generated__/core/useExportDocumentPdfMutation.graphql";
import { useMutation } from "#/lib/relay/useMutation";

const exportDocumentPdfMutation = graphql`
  mutation useExportDocumentPdfMutation(
    $input: ExportDocumentVersionPDFInput!
  ) {
    exportDocumentVersionPDF(input: $input) {
      data
    }
  }
`;

const exportGoogleDriveDocumentPdfMutation = graphql`
  mutation useExportDocumentPdfLiveMutation(
    $input: ExportGoogleDriveDocumentPDFInput!
  ) {
    exportGoogleDriveDocumentPDF(input: $input) {
      data
    }
  }
`;

type ExportResult = {
  requestKey: string;
  dataUri?: string;
  error?: Error;
};

export function useExportDocumentPdf(options: {
  documentVersionId?: string | null;
  googleDriveDocumentId?: string | null;
  reloadKey?: string | number | null;
}): {
  dataUri: string | null;
  isLoading: boolean;
  error: Error | null;
  reload: () => void;
} {
  const { documentVersionId, googleDriveDocumentId, reloadKey } = options;
  const [exportVersionPdf] = useMutation<useExportDocumentPdfMutation>(
    exportDocumentPdfMutation,
    { errorToast: false },
  );
  const [exportLivePdf] = useMutation<useExportDocumentPdfLiveMutation>(
    exportGoogleDriveDocumentPdfMutation,
    { errorToast: false },
  );
  const [result, setResult] = useState<ExportResult | null>(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  const reload = useCallback(() => {
    setReloadTrigger(t => t + 1);
  }, []);

  const targetKey = documentVersionId
    ? `version:${documentVersionId}`
    : googleDriveDocumentId
      ? `live:${googleDriveDocumentId}`
      : null;

  const requestKey = targetKey
    ? `${targetKey}:${String(reloadKey ?? "")}:${reloadTrigger}`
    : null;

  useEffect(() => {
    if (!requestKey || (!documentVersionId && !googleDriveDocumentId)) {
      return;
    }

    let cancelled = false;

    const promise = documentVersionId
      ? exportVersionPdf(
          {
            variables: {
              input: {
                documentVersionId,
                withSignatures: false,
                withWatermark: false,
              },
            },
          },
          { errorToast: false },
        ).then(res => res.exportDocumentVersionPDF.data)
      : exportLivePdf(
          {
            variables: {
              input: {
                documentId: googleDriveDocumentId as string,
              },
            },
          },
          { errorToast: false },
        ).then(res => res.exportGoogleDriveDocumentPDF.data);

    void promise
      .then((dataUri) => {
        if (!cancelled) {
          setResult({
            requestKey,
            dataUri,
          });
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setResult({
            requestKey,
            error: err,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    requestKey,
    documentVersionId,
    googleDriveDocumentId,
    exportVersionPdf,
    exportLivePdf,
  ]);

  const matching = requestKey != null && result?.requestKey === requestKey ? result : null;

  return {
    dataUri: matching?.dataUri ?? null,
    isLoading: requestKey != null && matching == null,
    error: matching?.error ?? null,
    reload,
  };
}
