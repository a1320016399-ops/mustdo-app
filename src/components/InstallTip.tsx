import { useState } from 'react';
import { isIOS, isStandalone } from '../utils/device';
import { CloseIcon, ShareIcon } from './Icons';

const DISMISS_KEY = 'mustdo_install_tip_dismissed';

function initialVisible(): boolean {
  if (!isIOS() || isStandalone()) return false;
  try {
    return window.localStorage.getItem(DISMISS_KEY) !== '1';
  } catch {
    return true;
  }
}

export function InstallTip() {
  const [visible, setVisible] = useState(initialVisible);

  if (!visible) return null;

  const dismiss = () => {
    setVisible(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // 忽略无痕模式下的存储错误。
    }
  };

  return (
    <div className="install-tip" role="note">
      <div className="install-tip-icon">
        <ShareIcon size={18} />
      </div>
      <div className="install-tip-copy">
        <strong>建议先添加主屏幕，再录入数据</strong>
        <span>
          点分享 → 添加到主屏幕
          <br />
          Safari 里的记录不会自动带过去
        </span>
      </div>
      <button
        type="button"
        className="install-tip-close"
        onClick={dismiss}
        aria-label="关闭安装提示"
      >
        <CloseIcon size={16} />
      </button>
    </div>
  );
}
