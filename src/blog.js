import './styles/main.css';
import 'nova-alert/dist/nova-alert.css';
import NovaAlert from 'nova-alert';

document.querySelectorAll('.copy-code-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const pre = btn.closest('.code-block')?.querySelector('code');
    if (!pre) return;
    navigator.clipboard?.writeText(pre.textContent || '').catch(() => {});
    NovaAlert.toast({
      type: 'success',
      title: 'Snippet copied',
      text: 'Ready to paste into your project.'
    });
  });
});

