'use client';

import dynamic from 'next/dynamic';
import { useEffect, useId, useRef, useState } from 'react';
import { LinkOutlined, QrcodeOutlined, ShareAltOutlined } from '@ant-design/icons';
import { useI18n } from '../providers/i18n-context';
import { shareDataFromDocument } from '../sharing/card';
import type { ShareMode } from './article-share-dialog';

const ArticleShareDialog = dynamic(() => import('./article-share-dialog').then((module) => module.ArticleShareDialog), {
  ssr: false,
});
type CardTask = { key: string; result: Promise<string>; value?: string };

export function ArticleShare() {
  const { locale } = useI18n();
  const isEnglish = locale === 'en';
  const dialogId = useId();
  const triggerRef = useRef<HTMLElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef(0);
  const cardTaskRef = useRef<CardTask | null>(null);
  const [opened, setOpened] = useState(false);
  const [mode, setMode] = useState<ShareMode>('card');
  const [status, setStatus] = useState('');
  const [card, setCard] = useState('');
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(
    () => () => {
      requestRef.current += 1;
    },
    []
  );

  const close = () => {
    requestRef.current += 1;
    setOpened(false);
    setBusy(false);
    setStatus('');
  };

  const open = async (next: ShareMode, trigger?: HTMLElement) => {
    const request = ++requestRef.current;
    if (trigger) triggerRef.current = trigger;
    const current = shareDataFromDocument();
    setMode(next);
    setUrl(current.url);
    setStatus('');
    setCard('');
    setBusy(false);
    setOpened(true);
    if (next === 'link') {
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(current.url);
        if (request === requestRef.current) setStatus(isEnglish ? 'Link copied.' : '网页链接已复制。');
      } catch {
        if (request === requestRef.current) {
          setStatus(isEnglish ? 'Select and copy the link below.' : '请长按或选中下方链接复制。');
        }
      }
      return;
    }

    const key = JSON.stringify([locale, current]);
    const savedHint = isEnglish
      ? 'Long-press to save, or download below.'
      : '长按图片保存，或点击下方下载，再发送给朋友。';
    let task = cardTaskRef.current;
    if (task?.key !== key) {
      task = { key, result: import('../sharing/card').then(({ createShareCard }) => createShareCard(current, locale)) };
      cardTaskRef.current = task;
    }
    if (task.value) {
      setCard(task.value);
      setStatus(savedHint);
      return;
    }

    setBusy(true);
    setStatus(isEnglish ? 'Creating card…' : '正在生成卡片…');
    try {
      task.value = await task.result;
      if (request !== requestRef.current) return;
      setCard(task.value);
      setStatus(savedHint);
    } catch {
      if (cardTaskRef.current === task) cardTaskRef.current = null;
      if (request === requestRef.current) {
        setStatus(
          isEnglish
            ? 'Could not create card. Try again or copy the link below.'
            : '卡片生成失败，请重试，或复制下方链接分享。'
        );
      }
    } finally {
      if (request === requestRef.current) setBusy(false);
    }
  };

  const shareNative = async (trigger?: HTMLElement) => {
    const current = shareDataFromDocument();
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: current.title,
          ...(current.description ? { text: current.description } : {}),
          url: current.url,
        });
        return;
      } catch (error) {
        if ((error as { name?: string } | null)?.name === 'AbortError') return;
      }
    }
    await open('link', trigger);
  };

  return (
    <>
      <section className="article-share" aria-label={isEnglish ? 'Share article' : '转发文章'}>
        <span className="article-share-label">{isEnglish ? 'Share' : '转发'}</span>
        <div className="article-share-options">
          <button type="button" onClick={(event) => void shareNative(event.currentTarget)}>
            <ShareAltOutlined aria-hidden="true" />
            <span>{isEnglish ? 'Share' : '分享'}</span>
          </button>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-controls={dialogId}
            onClick={(event) => void open('link', event.currentTarget)}
          >
            <LinkOutlined aria-hidden="true" />
            <span>{isEnglish ? 'Web link' : '网页'}</span>
          </button>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-controls={dialogId}
            onClick={(event) => void open('card', event.currentTarget)}
          >
            <QrcodeOutlined aria-hidden="true" />
            <span>{isEnglish ? 'QR card' : '二维码卡片'}</span>
          </button>
        </div>
      </section>
      {opened && (
        <ArticleShareDialog
          dialogId={dialogId}
          opened={opened}
          mode={mode}
          status={status}
          card={card}
          url={url}
          busy={busy}
          isEnglish={isEnglish}
          triggerRef={triggerRef}
          inputRef={inputRef}
          onClose={close}
          onRetryCard={() => void open('card')}
        />
      )}
    </>
  );
}
