'use client';

import type { RefObject } from 'react';
import { CloseOutlined } from '@ant-design/icons';
import { Dialog } from 'radix-ui';
import { ModalContent } from './primitives/modal';

export type ShareMode = 'link' | 'card';

export function ArticleShareDialog({
  dialogId,
  opened,
  mode,
  status,
  card,
  url,
  busy,
  isEnglish,
  triggerRef,
  inputRef,
  onClose,
  onRetryCard,
}: {
  dialogId: string;
  opened: boolean;
  mode: ShareMode;
  status: string;
  card: string;
  url: string;
  busy: boolean;
  isEnglish: boolean;
  triggerRef: RefObject<HTMLElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  onClose: () => void;
  onRetryCard: () => void;
}) {
  return (
    <Dialog.Root
      open={opened}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <ModalContent
        id={dialogId}
        returnFocusRef={triggerRef}
        className="article-share-dialog"
        onOpenAutoFocus={(event) => {
          if (mode !== 'link' || !inputRef.current) return;
          event.preventDefault();
          inputRef.current.focus();
          inputRef.current.select();
        }}
      >
        <header>
          <Dialog.Title asChild>
            <h2>{mode === 'link' ? (isEnglish ? 'Web link' : '网页链接') : isEnglish ? 'QR card' : '二维码卡片'}</h2>
          </Dialog.Title>
          <Dialog.Close asChild>
            <button type="button" aria-label={isEnglish ? 'Close' : '关闭'}>
              <CloseOutlined aria-hidden="true" />
            </button>
          </Dialog.Close>
        </header>
        <Dialog.Description asChild>
          <p role="status" aria-atomic="true">
            {status}
          </p>
        </Dialog.Description>
        {(mode === 'link' || (!busy && !card)) && (
          <input
            ref={inputRef}
            aria-label={isEnglish ? 'Page link' : '页面链接'}
            value={url}
            readOnly
            onFocus={(e) => e.currentTarget.select()}
          />
        )}
        {mode === 'card' && !busy && !card && (
          <button className="article-share-retry" type="button" onClick={onRetryCard}>
            {isEnglish ? 'Try again' : '重新生成'}
          </button>
        )}
        {mode === 'card' && card && (
          <div className="article-share-card">
            <img
              src={card}
              alt={isEnglish ? 'Article card with QR code' : '包含文章标题、封面和二维码的分享卡片'}
              loading="lazy"
              decoding="async"
            />
            <a href={card} download="elexvx-share.png">
              {isEnglish ? 'Download card' : '下载卡片'}
            </a>
          </div>
        )}
      </ModalContent>
    </Dialog.Root>
  );
}
