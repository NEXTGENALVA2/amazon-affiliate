import React, { useMemo, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { CatalogView, Product } from '../types';
import { ProductCard } from './ProductCard';

interface CollectionPageProps {
  collection: CatalogView;
  products: Product[];
  productsReady: boolean;
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
  onBuyNow: (product: Product, e: React.MouseEvent, variantUrl?: string) => void;
  retailerName: string;
  purchaseButtonLabel: string;
}

const PAGE_SIZE = 12;

const collectionLabels: Record<CatalogView, string> = {
  'all-products': 'All Products',
  'best-sellers': 'Best Sellers',
  'new-arrivals': 'New Arrivals',
};

const isNewArrival = (product: Product): boolean => {
  const createdAt = Date.parse(product.createdAt);
  const ageInDays = (Date.now() - createdAt) / (1000 * 60 * 60 * 24);
  return Number.isFinite(createdAt) && ageInDays >= 0 && ageInDays <= 30;
};

const matchesQuery = (product: Product, query: string): boolean => {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return !normalizedQuery || [product.title, product.brand, product.category]
    .some((value) => value.toLocaleLowerCase().includes(normalizedQuery));
};

export const CollectionPage: React.FC<CollectionPageProps> = ({
  collection,
  products,
  productsReady,
  onBack,
  onSelectProduct,
  onBuyNow,
  retailerName,
  purchaseButtonLabel,
}) => {
  const [query, setQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const collectionProducts = useMemo(() => {
    const matchesCollection = products.filter((product) =>
      collection === 'all-products' ||
      (collection === 'best-sellers' && product.isBestSeller === true) ||
      (collection === 'new-arrivals' && isNewArrival(product)),
    );
    if (collection === 'new-arrivals') {
      matchesCollection.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    }
    return matchesCollection;
  }, [collection, products]);

  const filteredProducts = collectionProducts.filter((product) => matchesQuery(product, query));
  const pageCount = Math.ceil(filteredProducts.length / PAGE_SIZE);
  const safePage = Math.min(currentPage, Math.max(pageCount, 1));
  const firstProductIndex = (safePage - 1) * PAGE_SIZE;
  const pageProducts = filteredProducts.slice(firstProductIndex, firstProductIndex + PAGE_SIZE);
  const pageNumbers = Array.from({ length: pageCount }, (_, index) => index + 1);

  const updateQuery = (value: string) => {
    setQuery(value);
    setCurrentPage(1);
  };

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-6 sm:px-6 sm:py-10 lg:px-8">
      <section aria-labelledby="collection-page-title" className="space-y-5 sm:space-y-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-950"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to storefront
            </button>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">Product collection</p>
            <h1 id="collection-page-title" className="mt-1 break-words text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              {collectionLabels[collection]}
            </h1>
          </div>
          <p className="text-xs text-slate-500 sm:text-right">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
          </p>
        </div>

        <form
          role="search"
          onSubmit={(event) => event.preventDefault()}
          className="relative mx-auto w-full max-w-3xl"
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            aria-label={`Search ${collectionLabels[collection]}`}
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            placeholder={`Search ${collectionLabels[collection].toLowerCase()} by name, brand, or category...`}
            className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-11 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 sm:h-14 sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => updateQuery('')}
              aria-label="Clear collection search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        {pageProducts.length > 0 ? (
          <>
            <p className="text-xs text-slate-500">
              Showing {firstProductIndex + 1}–{firstProductIndex + pageProducts.length} of {filteredProducts.length}
            </p>
            <div className="grid auto-rows-fr grid-cols-2 items-stretch gap-3 sm:gap-5 lg:grid-cols-3">
              {pageProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={onSelectProduct}
                  onBuyNow={onBuyNow}
                  retailerName={retailerName}
                  purchaseButtonLabel={purchaseButtonLabel}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center">
            <p className="font-bold text-slate-800">
              {!productsReady
                ? 'Loading products...'
                : query
                  ? 'No matching products found.'
                  : `No ${collectionLabels[collection].toLowerCase()} available right now.`}
            </p>
            {productsReady && query && <p className="mt-1 text-sm text-slate-500">Try another product name, brand, or category.</p>}
          </div>
        )}

        {pageCount > 1 && (
          <nav aria-label="Product collection pages" className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => goToPage(safePage - 1)}
              disabled={safePage === 1}
              aria-label="Previous page"
              className="inline-flex h-10 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:border-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Previous</span>
            </button>
            {pageNumbers.map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => goToPage(page)}
                aria-label={`Page ${page}`}
                aria-current={page === safePage ? 'page' : undefined}
                className={`h-10 min-w-10 rounded-lg border px-3 text-sm font-bold ${
                  page === safePage
                    ? 'border-slate-950 bg-slate-950 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-amber-400'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              onClick={() => goToPage(safePage + 1)}
              disabled={safePage === pageCount}
              aria-label="Next page"
              className="inline-flex h-10 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:border-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </nav>
        )}
      </section>
    </main>
  );
};
