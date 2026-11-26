import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '../ui/button';

export function CopyButton({ value, label = 'Copy', copiedLabel = 'Copied!', variant = 'outline', size = 'sm' }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button type="button" variant={variant} size={size} onClick={handleCopy}>
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? copiedLabel : label}
    </Button>
  );
}
