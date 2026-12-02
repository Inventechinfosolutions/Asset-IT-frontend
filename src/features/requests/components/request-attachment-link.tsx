import { useState } from 'react';

import { fetchRequestAttachmentApi } from '../api/requests-api';
import { DocumentIcon, EyeIcon } from './request-action-icons';

type RequestAttachmentLinkProps = {
  requestId: number;
  fileName?: string | null;
  className?: string;
  /** Compact icon-only control for table action columns. */
  variant?: 'button' | 'icon';
};

export function RequestAttachmentLink({
  requestId,
  fileName,
  className,
  variant = 'button',
}: RequestAttachmentLinkProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function onDownload() {
    setError('');
    setLoading(true);
    try {
      const { url, fileName: remoteName } =
        await fetchRequestAttachmentApi(requestId);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      if (remoteName || fileName) {
        anchor.download = remoteName || fileName || 'attachment';
      }
      anchor.click();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed');
    } finally {
      setLoading(false);
    }
  }

  if (variant === 'icon') {
    return (
      <button
        type="button"
        className={className ?? 'btn-icon'}
        onClick={onDownload}
        disabled={loading}
        aria-label={
          fileName ? `Download document ${fileName}` : 'Download attached document'
        }
        title={fileName ? `Download: ${fileName}` : 'Download document'}
      >
        <DocumentIcon />
      </button>
    );
  }

  return (
    <div className={className ?? 'request-attachment'}>
      <button
        type="button"
        className="btn-icon request-attachment-view"
        onClick={onDownload}
        disabled={loading}
        aria-label={
          fileName ? `Download document ${fileName}` : 'Download attached document'
        }
        title={fileName ? `Download: ${fileName}` : 'Download document'}
      >
        <EyeIcon />
      </button>
      <span className="request-attachment-name" title={fileName || undefined}>
        {loading ? 'Preparing…' : fileName || 'Attached document'}
      </span>
      {error ? <p className="form-error">{error}</p> : null}
    </div>
  );
}
