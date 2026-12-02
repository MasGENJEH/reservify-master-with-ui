import React from 'react';
import { statusLabel, statusTone } from '../utils/format';

const TONE_CLASS = {
  success: 'badge badge-success',
  warning: 'badge badge-warning',
  danger: 'badge badge-danger',
  neutral: 'badge badge-neutral'
};

export default function StatusBadge({ status }) {
  return <span className={TONE_CLASS[statusTone(status)]}>{statusLabel(status)}</span>;
}
