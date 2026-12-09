import {
  findPiece,
  initialSelection,
  type PieceId,
  type Technique,
  type TechniqueName,
} from '../data/catalogo';
import {
  evaluateBuilder,
  normalizeQuantity,
  photoKeyFor,
  selectTechnique,
} from './builder-logic';

const section = document.getElementById('monte');
const form = document.getElementById('builder');
const quantityInput = document.getElementById('qtd');
const minBox = document.getElementById('min');
const status = document.getElementById('status');
const whatsapp = document.getElementById('wa');

if (
  section &&
  form &&
  quantityInput instanceof HTMLInputElement &&
  minBox &&
  status &&
  whatsapp instanceof HTMLAnchorElement
) {
  let pieceId: PieceId = initialSelection.pieceId;
  let techniqueName: TechniqueName = initialSelection.techniqueName;

  const pieceRadios = [...form.querySelectorAll<HTMLInputElement>('input[name="peca"]')];
  const panels = [...section.querySelectorAll<HTMLElement>('[data-piece-panel]')];
  const previews = [...section.querySelectorAll<HTMLElement>('[data-photo]')];
  const stepButtons = [...form.querySelectorAll<HTMLButtonElement>('[data-step]')];

  const isPieceId = (value: string): value is PieceId =>
    pieceRadios.some((radio) => radio.value === value);

  const activePanel = () => panels.find((panel) => panel.dataset.piecePanel === pieceId);

  const currentTechnique = (): Technique => {
    const piece = findPiece(pieceId);
    const technique = piece.techniques.find((candidate) => candidate.name === techniqueName);
    return technique ?? selectTechnique(piece);
  };

  const syncPreview = (technique: Technique) => {
    const key = photoKeyFor(findPiece(pieceId), technique.name);
    previews.forEach((preview) => {
      preview.hidden = preview.dataset.photo !== key;
    });
  };

  const render = (rawQuantity: string | number) => {
    const technique = currentTechnique();
    const result = evaluateBuilder(findPiece(pieceId), technique, rawQuantity);

    // Só reescreve quando muda: evita anúncio redundante do aria-live no load.
    if (minBox.textContent !== result.minimumText) minBox.textContent = result.minimumText;
    if (status.textContent !== result.statusText) status.textContent = result.statusText;
    status.dataset.state = result.state;

    whatsapp.href = result.whatsappUrl;
    whatsapp.setAttribute('aria-disabled', String(!result.whatsappEnabled));
    whatsapp.tabIndex = result.whatsappEnabled ? 0 : -1;

    syncPreview(technique);
  };

  const checkTechnique = (name: TechniqueName) => {
    const panel = activePanel();
    if (!panel) return;

    panel.querySelectorAll<HTMLInputElement>('input[name="tecnica"]').forEach((radio) => {
      radio.checked = radio.value === name;
    });
  };

  const setPiece = (id: PieceId) => {
    pieceId = id;
    const technique = selectTechnique(findPiece(id));
    techniqueName = technique.name;

    pieceRadios.forEach((radio) => {
      radio.checked = radio.value === id;
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.piecePanel !== id;
    });
    checkTechnique(technique.name);
    render(quantityInput.value);
  };

  const setQuantity = (value: number) => {
    quantityInput.value = String(value);
    render(value);
  };

  form.addEventListener('change', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;

    if (target.name === 'peca' && isPieceId(target.value)) {
      setPiece(target.value);
    } else if (target.name === 'tecnica') {
      techniqueName = target.value as TechniqueName;
      render(quantityInput.value);
    }
  });

  quantityInput.addEventListener('input', () => render(quantityInput.value));
  quantityInput.addEventListener('blur', () => {
    const normalized = normalizeQuantity(quantityInput.value);
    quantityInput.value = String(normalized);
    render(normalized);
  });

  stepButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const step = Number(button.dataset.step);
      const current = Number.parseInt(quantityInput.value, 10) || 0;
      setQuantity(normalizeQuantity(current + step));
    });
  });

  // Sem backend: o envio real é o link do WhatsApp.
  form.addEventListener('submit', (event) => {
    event.preventDefault();
  });

  // O href sem JavaScript é o link direto; aria-disabled bloqueia o clique.
  whatsapp.addEventListener('click', (event) => {
    if (whatsapp.getAttribute('aria-disabled') === 'true') event.preventDefault();
  });

  // Item adiado da T05: clicar num item da lista já escolhe a peça.
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const link = target.closest<HTMLAnchorElement>('#solucoes a[data-piece]');
    const value = link?.dataset.piece;
    if (value && isPieceId(value)) setPiece(value);
  });

  render(initialSelection.quantity);
}
