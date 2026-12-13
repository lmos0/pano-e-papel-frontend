import type { AdminProduct } from '../../domain/adminProduct';
import type { CustomField } from '../../domain/customFields';
import type { AdminMessagePatch, AdminProductPatch } from '../../features/admin/ports';
import { normalizeForSearch } from '../../shared/text';
import type { R2KeyRegistry } from './r2ImageUploader';

const MAX_KEY_LENGTH = 50;

function toCustomFieldKey(field: CustomField, index: number, usedKeys: Set<string>): string {
  const source = field.key !== undefined && field.key !== '' ? field.key : field.label;
  const base =
    normalizeForSearch(source)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, MAX_KEY_LENGTH)
      .replace(/-$/, '') || `campo-${index + 1}`;
  let candidate = base;
  let suffix = 2;
  while (usedKeys.has(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  usedKeys.add(candidate);
  return candidate;
}

export function buildSaveProductPayload(
  product: AdminProduct,
  registry: R2KeyRegistry,
): Record<string, unknown> {
  const usedKeys = new Set<string>();
  const images = product.photos.flatMap((photoUrl, index) => {
    const r2Key = registry.resolve(photoUrl);
    if (r2Key === null) return [];
    return [{ r2Key, alt: `${product.name} — foto ${index + 1}` }];
  });

  return {
    categoryId: product.categoryId,
    name: product.name,
    description: product.description,
    highlights: product.highlights,
    badge: product.badge,
    priceCents: product.priceCents,
    stock: product.stockUnits,
    productionDays: product.productionDays,
    packageSize: product.packageSize,
    visible: product.isActive,
    images,
    customFields: product.customFields.map((field, index) => ({
      key: toCustomFieldKey(field, index, usedKeys),
      label: field.label,
      type: field.type,
      required: field.isRequired,
      maxLength: field.type === 'select' ? null : field.maxLength,
      options: field.type === 'select' ? field.options : [],
      placeholder: field.placeholder,
    })),
  };
}

export function buildMessagePatchBody(patch: AdminMessagePatch): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (patch.markUnread === true) {
    body['status'] = 'new';
  } else if (patch.status !== undefined) {
    body['status'] = patch.status === 'new' ? 'read' : patch.status;
  }
  if (patch.internalNotes !== undefined) {
    body['ownerNotes'] = patch.internalNotes === '' ? null : patch.internalNotes;
  }
  return body;
}

export function buildProductPatchBody(patch: AdminProductPatch): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (patch.priceCents !== undefined) body['priceCents'] = patch.priceCents;
  if (patch.isActive !== undefined) body['visible'] = patch.isActive;
  if (patch.stockUnits !== undefined) body['stock'] = patch.stockUnits;
  return body;
}
