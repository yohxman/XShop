'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/Icon';
import { Field, StatusBadge } from '@/components/ui';
import { PageHeader } from '@/components/admin/parts';
import { useToast } from '@/components/Toast';
import { useAdmin, useDB } from '@/lib/hooks';
import { discountPercent, fileToDataUrl, money, saveProduct } from '@/lib/db';

// Single product today, but the page works on a list so more products can be added later.
export default function AdminProducts() {
  const db = useDB();
  const { admin } = useAdmin();
  const { toast } = useToast();
  const fileRef = useRef(null);
  const [selId, setSelId] = useState(null);
  const [f, setF] = useState(null);
  const [urlInput, setUrlInput] = useState('');
  const [errors, setErrors] = useState({});

  const product = db ? db.products.find((p) => p.id === selId) || db.products[0] : null;

  // load the product into the form once (and when switching product)
  useEffect(() => {
    if (!product) return;
    setSelId(product.id);
    setF({
      ...product,
      price: String(product.price),
      originalPrice: String(product.originalPrice),
      stock: String(product.stock),
      discountMode: 'auto',
      discount: String(product.discount ?? discountPercent(product)),
      details: product.details.map((d) => ({ ...d })),
      images: [...product.images],
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  if (!db || !admin || !f) return null;

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const price = Number(f.price) || 0;
  const orig = Number(f.originalPrice) || 0;
  const autoDisc = orig > price && price > 0 ? Math.round((1 - price / orig) * 100) : 0;

  const addFiles = async (files) => {
    for (const file of Array.from(files || [])) {
      try {
        const url = await fileToDataUrl(file, 900, 0.78);
        setF((s) => ({ ...s, images: [...s.images, url] }));
      } catch (err) {
        toast(err.message, 'error');
      }
    }
  };

  const addUrl = () => {
    const u = urlInput.trim();
    if (!/^https?:\/\//i.test(u)) return toast('Enter a full image URL starting with http(s)://', 'error');
    setF((s) => ({ ...s, images: [...s.images, u] }));
    setUrlInput('');
  };

  const move = (i, dir) =>
    setF((s) => {
      const imgs = [...s.images];
      const j = i + dir;
      if (j < 0 || j >= imgs.length) return s;
      [imgs[i], imgs[j]] = [imgs[j], imgs[i]];
      return { ...s, images: imgs };
    });

  const save = (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Product name is required.';
    if (!(price > 0)) er.price = 'Enter a price greater than 0.';
    if (!(orig >= price)) er.originalPrice = 'Original price must be at least the selling price.';
    if (!Number.isInteger(Number(f.stock)) || Number(f.stock) < 0) er.stock = 'Stock must be 0 or more.';
    if (f.images.length === 0) er.images = 'Add at least one product image.';
    setErrors(er);
    if (Object.keys(er).length) return toast('Please fix the highlighted fields.', 'error');

    try {
      saveProduct(
        {
          id: f.id,
          name: f.name.trim(),
          tagline: f.tagline,
          description: f.description,
          price,
          originalPrice: orig,
          discount: f.discountMode === 'manual' ? Math.min(99, Math.max(0, Number(f.discount) || 0)) : autoDisc,
          stock: Number(f.stock),
          available: f.available,
          details: f.details.filter((d) => d.label.trim() || d.value.trim()),
          images: f.images,
        },
        admin.name
      );
      toast('Product saved. The storefront is updated.', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Products"
        subtitle="Edit the product shown on the storefront"
        actions={<button className="btn-outline btn-sm" disabled title="Multi-product support is planned for a later version"><Icon name="plus" size={16} /> Add product (soon)</button>}
      />

      {db.products.length > 1 && (
        <div className="mb-4 flex gap-2">
          {db.products.map((p) => (
            <button key={p.id} onClick={() => setSelId(p.id)} className={'btn-sm rounded-xl px-4 font-semibold ' + (p.id === selId ? 'bg-brand-600 text-white' : 'bg-white text-brand-700')}>{p.name}</button>
          ))}
        </div>
      )}

      <form onSubmit={save} noValidate className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <div className="card space-y-4 p-5 sm:p-6">
            <h3 className="text-lg font-extrabold text-brand-900">Basic information</h3>
            <Field label="Product name" error={errors.name}>
              <input className={'input ' + (errors.name ? 'input-error' : '')} value={f.name} onChange={set('name')} />
            </Field>
            <Field label="Short tagline">
              <input className="input" value={f.tagline} onChange={set('tagline')} />
            </Field>
            <Field label="Description">
              <textarea className="input min-h-[130px] resize-y" value={f.description} onChange={set('description')} />
            </Field>
          </div>

          <div className="card space-y-4 p-5 sm:p-6">
            <h3 className="text-lg font-extrabold text-brand-900">Pricing &amp; stock</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Selling price (৳)" error={errors.price}>
                <input className={'input ' + (errors.price ? 'input-error' : '')} inputMode="numeric" value={f.price} onChange={set('price')} />
              </Field>
              <Field label="Original price (৳)" error={errors.originalPrice}>
                <input className={'input ' + (errors.originalPrice ? 'input-error' : '')} inputMode="numeric" value={f.originalPrice} onChange={set('originalPrice')} />
              </Field>
              <Field label="Stock quantity" error={errors.stock}>
                <input className={'input ' + (errors.stock ? 'input-error' : '')} inputMode="numeric" value={f.stock} onChange={set('stock')} />
              </Field>
            </div>
            <div className="grid items-end gap-4 sm:grid-cols-3">
              <Field label="Discount" hint={f.discountMode === 'auto' ? 'Calculated from the two prices.' : 'Manual badge value (%).'}>
                <div className="flex gap-2">
                  <input className="input" inputMode="numeric" disabled={f.discountMode === 'auto'} value={f.discountMode === 'auto' ? autoDisc : f.discount} onChange={set('discount')} />
                  <span className="flex items-center rounded-2xl bg-brand-100 px-4 font-bold text-brand-700">%</span>
                </div>
              </Field>
              <label className="flex cursor-pointer items-center gap-2.5 pb-3.5 text-sm font-semibold text-slate-600">
                <input type="checkbox" className="h-5 w-5 accent-brand-600" checked={f.discountMode === 'manual'} onChange={(e) => setF((s) => ({ ...s, discountMode: e.target.checked ? 'manual' : 'auto' }))} />
                Set discount manually
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-brand-50 px-4 py-3.5">
                <span className="text-sm font-bold text-brand-900">Available for sale</span>
                <span className={'relative inline-flex h-7 w-12 items-center rounded-full transition ' + (f.available ? 'bg-emerald-500' : 'bg-slate-300')}>
                  <input type="checkbox" className="peer sr-only" checked={f.available} onChange={(e) => setF((s) => ({ ...s, available: e.target.checked }))} />
                  <span className={'inline-block h-5 w-5 rounded-full bg-white shadow transition ' + (f.available ? 'translate-x-6' : 'translate-x-1')} />
                </span>
              </label>
            </div>
          </div>

          <div className="card space-y-3 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-brand-900">Product details</h3>
              <button type="button" className="btn-soft btn-sm" onClick={() => setF((s) => ({ ...s, details: [...s.details, { label: '', value: '' }] }))}><Icon name="plus" size={16} /> Add row</button>
            </div>
            {f.details.map((d, i) => (
              <div key={i} className="grid grid-cols-[1fr_2fr_auto] gap-2">
                <input className="input py-2.5" placeholder="Label" value={d.label} onChange={(e) => setF((s) => ({ ...s, details: s.details.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) }))} />
                <input className="input py-2.5" placeholder="Value" value={d.value} onChange={(e) => setF((s) => ({ ...s, details: s.details.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) }))} />
                <button type="button" className="rounded-xl p-2.5 text-rose-600 hover:bg-rose-50" aria-label="Remove row" onClick={() => setF((s) => ({ ...s, details: s.details.filter((_, j) => j !== i) }))}><Icon name="trash" size={18} /></button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card space-y-4 p-5 sm:p-6">
            <h3 className="text-lg font-extrabold text-brand-900">Images</h3>
            {errors.images && <p className="field-error">{errors.images}</p>}
            <div className="grid grid-cols-2 gap-3">
              {f.images.map((src, i) => (
                <div key={i} className="group relative overflow-hidden rounded-2xl bg-brand-100 ring-1 ring-brand-100">
                  <img src={src} alt={'Product image ' + (i + 1)} className="aspect-square w-full object-cover" />
                  {i === 0 && <span className="absolute left-2 top-2 rounded-lg bg-accent-500 px-2 py-0.5 text-[10px] font-extrabold text-white">MAIN</span>}
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-brand-950/80 to-transparent p-2 text-white">
                    <span className="flex gap-1">
                      <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded-lg bg-white/20 p-1.5 hover:bg-white/40 disabled:opacity-30" aria-label="Move earlier"><Icon name="arrowLeft" size={14} /></button>
                      <button type="button" onClick={() => move(i, 1)} disabled={i === f.images.length - 1} className="rounded-lg bg-white/20 p-1.5 hover:bg-white/40 disabled:opacity-30" aria-label="Move later"><Icon name="arrowRight" size={14} /></button>
                    </span>
                    <button type="button" onClick={() => setF((s) => ({ ...s, images: s.images.filter((_, j) => j !== i) }))} className="rounded-lg bg-rose-600 p-1.5 hover:bg-rose-700" aria-label="Remove image"><Icon name="trash" size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
            <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
            <button type="button" onClick={() => fileRef.current?.click()} className="flex w-full flex-col items-center gap-1.5 rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/60 py-5 text-sm font-semibold text-brand-700 hover:bg-brand-50">
              <Icon name="upload" size={22} /> Upload images
            </button>
            <div className="flex gap-2">
              <input className="input py-2.5 text-sm" placeholder="…or paste an image URL" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} />
              <button type="button" onClick={addUrl} className="btn-soft btn-sm">Add</button>
            </div>
            <p className="text-xs text-slate-400">Uploaded images are resized and stored in your browser (demo). Only use images you have the rights to.</p>
          </div>

          <div className="card p-5 sm:p-6">
            <h3 className="mb-3 text-lg font-extrabold text-brand-900">Storefront preview</h3>
            <div className="overflow-hidden rounded-2xl ring-1 ring-brand-100">
              {f.images[0] && <img src={f.images[0]} alt="" className="aspect-[4/3] w-full object-cover" />}
              <div className="space-y-1 p-4">
                <p className="font-extrabold text-brand-900">{f.name || 'Product name'}</p>
                <p className="flex items-center gap-2"><span className="text-lg font-extrabold text-brand-700">{money(price)}</span>{orig > price && <span className="text-sm text-slate-400 line-through">{money(orig)}</span>}</p>
                <StatusBadge status={f.available && Number(f.stock) > 0 ? 'Approved' : 'Rejected'} />
                <span className="ml-2 text-xs text-slate-500">{f.available && Number(f.stock) > 0 ? 'Visible & orderable' : 'Shown as unavailable'}</span>
              </div>
            </div>
          </div>

          <button type="submit" className="btn-accent w-full py-4 text-base"><Icon name="check" size={18} /> Save product</button>
        </div>
      </form>
    </>
  );
}
