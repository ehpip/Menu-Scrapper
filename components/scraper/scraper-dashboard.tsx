'use client';

import React, { useState, useEffect } from 'react';
import { Store, MenuItem, MenuCategory, ImportHistory as HistoryType } from '@/types/menu';
import { Restaurant } from '@/types/restaurant';
import { UrlImportForm } from './url-import-form';
import { ScrapeProgress } from './scrape-progress';
import { ScrapeError } from './scrape-error';
import { RestaurantPreview } from './restaurant-preview';
import { MenuTable } from './menu-table';
import { MenuItemEditor } from './menu-item-editor';
import { BulkActions } from './bulk-actions';
import { ExportPanel } from './export-panel';
import { ImportPanel } from './import-panel';
import { ImportHistory } from './import-history';
import { ManualHtmlModal } from './manual-html-modal';
import { DocModal } from './doc-modal';
import { SettingsModal } from './settings-modal';
import { MOCK_DEMO_STORE } from '@/lib/scraper/gofood/mock-data';
import { parseRawHtmlMenu } from '@/lib/scraper/gofood/parser';
import { pruneHtmlContent } from '@/lib/scraper/gofood/cleaner';
import {
  saveStoreToLocal,
  loadStoreFromLocal,
  saveHistoryToLocal,
  loadHistoryFromLocal,
  addHistoryEntry,
} from '@/lib/utils/storage';
import { generateId, slugify } from '@/lib/utils/ids';
import {
  UtensilsCrossed,
  Sun,
  Moon,
  BookOpen,
  Settings,
  Trash2,
  Sparkles,
  Layers,
  Zap,
  Upload,
  Download,
  AlertTriangle,
  Code2,
} from 'lucide-react';

export const ScraperDashboard: React.FC = () => {
  const [store, setStore] = useState<Store | null>(null);
  const [history, setHistory] = useState<HistoryType[]>([]);
  const [activeTab, setActiveTab] = useState<'import' | 'items' | 'export' | 'file'>('import');

  // Scraper execution states
  const [isExtracting, setIsExtracting] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  const [scrapeError, setScrapeError] = useState('');

  // Table selection & editing
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);

  // Modals
  const [isManualHtmlOpen, setIsManualHtmlOpen] = useState(false);
  const [isDocOpen, setIsDocOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);

  // Settings
  const [useMock, setUseMock] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Load initial local storage data and theme on mount after hydration
  useEffect(() => {
    const timer = setTimeout(() => {
      const savedStore = loadStoreFromLocal();
      if (savedStore) {
        setStore(savedStore);
        setActiveTab('items');
      }
      setHistory(loadHistoryFromLocal());

      if (typeof window !== 'undefined') {
        const isDark =
          document.documentElement.classList.contains('dark') ||
          window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (isDark) {
          setDarkMode(true);
          document.documentElement.classList.add('dark');
        }
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Save store to local storage on mutation
  useEffect(() => {
    saveStoreToLocal(store);
  }, [store]);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleExtractFromUrl = async (url: string) => {
    setIsExtracting(true);
    setScrapeError('');
    setProgressStep(0);

    const stepInterval = setInterval(() => {
      setProgressStep((prev) => (prev < 4 ? prev + 1 : prev));
    }, 600);

    try {
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, useMock }),
      });

      clearInterval(stepInterval);
      setProgressStep(4);

      const data = await response.json();

      if (!data.success) {
        setScrapeError(data.error || 'Failed to extract menu data.');
        setIsExtracting(false);
        return;
      }

      const extractedCategories: MenuCategory[] = data.categories || [];
      const restaurant: Restaurant = data.restaurant || { name: 'Extracted Restaurant' };

      const newStore: Store = {
        id: generateId('store'),
        name: restaurant.name,
        description: restaurant.description,
        image: restaurant.image,
        address: restaurant.address,
        rating: restaurant.rating,
        categories: extractedCategories,
        createdAt: new Date().toISOString(),
      };

      setStore(newStore);

      const totalItemsCount = extractedCategories.flatMap((c) => c.items).length;

      // Add to import history
      const historyItem: HistoryType = {
        id: generateId('hist'),
        restaurantName: restaurant.name,
        sourceUrl: url,
        itemCount: totalItemsCount,
        importedAt: new Date().toISOString(),
        storeData: newStore,
      };
      const updatedHistory = addHistoryEntry(historyItem);
      setHistory(updatedHistory);

      setIsExtracting(false);
      setActiveTab('items');
    } catch (err: any) {
      clearInterval(stepInterval);
      setScrapeError(err.message || 'An unexpected error occurred during extraction.');
      setIsExtracting(false);
    }
  };

  const handleParseManualHtml = (htmlContent: string) => {
    try {
      setIsExtracting(true);
      setScrapeError('');

      // Prune HTML client-side to strip huge CSS, SVG, base64 data URIs, and unneeded scripts
      const pruned = pruneHtmlContent(htmlContent);

      // 1. Attempt client-side parsing first (0 network payload, completely avoids 413 limits)
      const clientResult = parseRawHtmlMenu(pruned || htmlContent);

      if (clientResult.success && clientResult.items && clientResult.items.length > 0) {
        setIsExtracting(false);
        const categories: MenuCategory[] = clientResult.categories || [];
        const restaurant: Restaurant = clientResult.restaurant || { name: 'Manual Import Restaurant' };

        const newStore: Store = {
          id: generateId('store'),
          name: restaurant.name,
          description: restaurant.description,
          image: restaurant.image,
          address: restaurant.address,
          rating: restaurant.rating,
          categories,
          createdAt: new Date().toISOString(),
        };

        setStore(newStore);
        setActiveTab('items');

        const totalItems = categories.flatMap((c) => c.items).length;
        const historyItem: HistoryType = {
          id: generateId('hist_manual'),
          restaurantName: newStore.name,
          sourceUrl: 'Manual HTML Import',
          itemCount: totalItems,
          importedAt: new Date().toISOString(),
          storeData: newStore,
        };
        setHistory(addHistoryEntry(historyItem));
        return;
      }

      // 2. Fallback: Post pruned HTML payload (~100KB instead of 10MB) to API endpoint
      fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: pruned || htmlContent }),
      })
        .then((res) => res.json())
        .then((data) => {
          setIsExtracting(false);
          if (!data.success) {
            setScrapeError(data.error || 'Failed to parse raw HTML.');
            return;
          }

          const categories: MenuCategory[] = data.categories || [];
          const restaurant: Restaurant = data.restaurant || { name: 'Manual Import Restaurant' };

          const newStore: Store = {
            id: generateId('store'),
            name: restaurant.name,
            description: restaurant.description,
            image: restaurant.image,
            address: restaurant.address,
            rating: restaurant.rating,
            categories,
            createdAt: new Date().toISOString(),
          };

          setStore(newStore);
          setActiveTab('items');

          const totalItems = categories.flatMap((c) => c.items).length;
          const historyItem: HistoryType = {
            id: generateId('hist_manual'),
            restaurantName: newStore.name,
            sourceUrl: 'Manual HTML Import',
            itemCount: totalItems,
            importedAt: new Date().toISOString(),
            storeData: newStore,
          };
          setHistory(addHistoryEntry(historyItem));
        })
        .catch((err) => {
          setIsExtracting(false);
          setScrapeError(err.message || 'Error processing manual HTML.');
        });
    } catch (err: any) {
      setIsExtracting(false);
      setScrapeError(err.message || 'Error processing manual HTML.');
    }
  };

  const handleLoadDemo = () => {
    setStore(MOCK_DEMO_STORE);
    setScrapeError('');
    setActiveTab('items');

    const totalItems = MOCK_DEMO_STORE.categories.flatMap((c) => c.items).length;
    const historyItem: HistoryType = {
      id: generateId('hist_demo'),
      restaurantName: MOCK_DEMO_STORE.name,
      sourceUrl: 'https://gofood.co.id/demo',
      itemCount: totalItems,
      importedAt: new Date().toISOString(),
      storeData: MOCK_DEMO_STORE,
    };
    setHistory(addHistoryEntry(historyItem));
  };

  const handleClearProject = () => {
    setStore(null);
    setSelectedItemIds([]);
    setIsClearConfirmOpen(false);
    setActiveTab('import');
  };

  // Item & Category Mutations
  const allItems = store ? store.categories.flatMap((c) => c.items) : [];
  const categoriesList = store ? store.categories.map((c) => c.name) : [];

  const handleToggleSelectItem = (id: string) => {
    setSelectedItemIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    setSelectedItemIds(allItems.map((i) => i.id));
  };

  const handleDeselectAll = () => {
    setSelectedItemIds([]);
  };

  const handleSaveItem = (savedItem: MenuItem) => {
    if (!store) return;

    let categoryExists = false;
    const updatedCategories = store.categories.map((cat) => {
      if (cat.name === savedItem.category) {
        categoryExists = true;
        const itemExists = cat.items.some((i) => i.id === savedItem.id);
        const updatedItems = itemExists
          ? cat.items.map((i) => (i.id === savedItem.id ? savedItem : i))
          : [...cat.items, savedItem];

        return { ...cat, items: updatedItems };
      } else {
        // Remove item from previous category if category changed
        return {
          ...cat,
          items: cat.items.filter((i) => i.id !== savedItem.id),
        };
      }
    });

    // If new category was created
    if (!categoryExists) {
      updatedCategories.push({
        id: generateId(`cat_${slugify(savedItem.category)}`),
        name: savedItem.category,
        items: [savedItem],
      });
    }

    setStore({ ...store, categories: updatedCategories });
  };

  const handleDuplicateItem = (item: MenuItem) => {
    if (!store) return;
    const dup: MenuItem = {
      ...item,
      id: generateId('item'),
      name: `${item.name} (Copy)`,
    };
    handleSaveItem(dup);
  };

  const handleDeleteItem = (id: string) => {
    if (!store) return;
    const updatedCategories = store.categories.map((cat) => ({
      ...cat,
      items: cat.items.filter((i) => i.id !== id),
    }));
    setStore({ ...store, categories: updatedCategories });
    setSelectedItemIds((prev) => prev.filter((i) => i !== id));
  };

  const handleBulkChangeCategory = (newCategory: string) => {
    if (!store || selectedItemIds.length === 0) return;

    // Collect target items
    const targetItems = allItems.filter((i) => selectedItemIds.includes(i.id));

    // Remove targets from all existing categories
    let updatedCategories = store.categories.map((cat) => ({
      ...cat,
      items: cat.items.filter((i) => !selectedItemIds.includes(i.id)),
    }));

    // Find or add target category
    let targetCatObj = updatedCategories.find((c) => c.name === newCategory);
    if (!targetCatObj) {
      targetCatObj = {
        id: generateId(`cat_${slugify(newCategory)}`),
        name: newCategory,
        items: [],
      };
      updatedCategories.push(targetCatObj);
    }

    const updatedTargetItems = targetItems.map((i) => ({ ...i, category: newCategory }));
    targetCatObj.items.push(...updatedTargetItems);

    setStore({ ...store, categories: updatedCategories });
  };

  const handleBulkSetAvailability = (available: boolean) => {
    if (!store || selectedItemIds.length === 0) return;

    const updatedCategories = store.categories.map((cat) => ({
      ...cat,
      items: cat.items.map((i) =>
        selectedItemIds.includes(i.id) ? { ...i, available } : i
      ),
    }));

    setStore({ ...store, categories: updatedCategories });
  };

  const handleBulkDeleteSelected = () => {
    if (!store || selectedItemIds.length === 0) return;

    const updatedCategories = store.categories.map((cat) => ({
      ...cat,
      items: cat.items.filter((i) => !selectedItemIds.includes(i.id)),
    }));

    setStore({ ...store, categories: updatedCategories });
    setSelectedItemIds([]);
  };

  const handleGenerateDummyData = (config: {
    storeName: string;
    randomizePrices: boolean;
    generateDescriptions: boolean;
    generatePlaceholderImages: boolean;
  }) => {
    if (!store) return;

    const updatedCategories = store.categories.map((cat) => ({
      ...cat,
      items: cat.items.map((item) => {
        let price = item.price;
        if (config.randomizePrices) {
          // Adjust by random -10% to +10%, rounded to clean 1000 IDR step
          const multiplier = 0.9 + Math.random() * 0.2;
          const rawAdjusted = Math.round((price * multiplier) / 1000) * 1000;
          price = Math.max(5000, rawAdjusted);
        }

        let desc = item.description;
        if (config.generateDescriptions && (!desc || desc.trim().length === 0)) {
          desc = `Freshly prepared ${item.name} with authentic Indonesian flavors and spices.`;
        }

        let image = item.image;
        if (config.generatePlaceholderImages && (!image || !image.startsWith('http'))) {
          image = `https://picsum.photos/seed/${slugify(item.name)}/400/300`;
        }

        return {
          ...item,
          price,
          description: desc,
          image,
        };
      }),
    }));

    setStore({
      ...store,
      name: config.storeName.trim() || store.name,
      categories: updatedCategories,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-600 text-white rounded-xl shadow-xs">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
                Menu Scraper
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                  v1.0
                </span>
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Import restaurant menus and turn them into clean dummy data.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsDocOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <span className="hidden sm:inline">Documentation</span>
            </button>

            <button
              onClick={() => setIsSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              <Settings className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Settings</span>
            </button>

            <button
              onClick={toggleDarkMode}
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              title="Toggle Dark / Light Mode"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {store && (
              <button
                onClick={() => setIsClearConfirmOpen(true)}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl transition-colors"
                title="Clear Project"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-1 overflow-x-auto">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('import')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all ${
                activeTab === 'import'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              Scrape URL
            </button>

            <button
              onClick={() => setActiveTab('items')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all ${
                activeTab === 'items'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Menu Editor ({allItems.length})
            </button>

            <button
              onClick={() => setActiveTab('export')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all ${
                activeTab === 'export'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              Generate & Export
            </button>

            <button
              onClick={() => setActiveTab('file')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all ${
                activeTab === 'file'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              Import File / History
            </button>
          </div>

          {store && (
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 hidden md:block">
              Active: <strong className="text-emerald-600 dark:text-emerald-400">{store.name}</strong> ({allItems.length} items)
            </div>
          )}
        </div>

        {/* Tab 1: Scrape & URL Import */}
        {activeTab === 'import' && (
          <div className="space-y-6">
            <UrlImportForm
              onExtract={handleExtractFromUrl}
              onLoadDemo={handleLoadDemo}
              onOpenManualHtml={() => setIsManualHtmlOpen(true)}
              isExtracting={isExtracting}
            />

            {isExtracting && <ScrapeProgress currentStep={progressStep} />}

            {scrapeError && (
              <ScrapeError
                error={scrapeError}
                onRetry={() => setScrapeError('')}
                onOpenManualHtml={() => setIsManualHtmlOpen(true)}
                onLoadDemo={handleLoadDemo}
              />
            )}

            {store ? (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Current Extracted Restaurant Preview
                  </h3>
                  <button
                    onClick={() => setActiveTab('items')}
                    className="text-xs font-semibold text-emerald-600 hover:underline"
                  >
                    Open Menu Table →
                  </button>
                </div>
                <RestaurantPreview
                  restaurant={{
                    name: store.name,
                    description: store.description,
                    image: store.image,
                    address: store.address,
                    rating: store.rating,
                  }}
                  totalItems={allItems.length}
                  totalCategories={store.categories.length}
                  onUpdateRestaurant={(upd) => setStore({ ...store, ...upd })}
                />
              </div>
            ) : (
              /* Empty State */
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center shadow-xs space-y-4">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600">
                  <UtensilsCrossed className="w-8 h-8" />
                </div>
                <div className="max-w-md mx-auto space-y-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Import a restaurant menu
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Paste a supported GoFood URL above to extract menu items, prices, and categories into clean test data.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    onClick={handleLoadDemo}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors"
                  >
                    <Sparkles className="w-4 h-4" />
                    Load Demo Restaurant (Warung Nusantara)
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Menu Table & Items Editor */}
        {activeTab === 'items' && (
          <div className="space-y-6">
            {!store ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center shadow-xs space-y-4">
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                  No Menu Loaded
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Import a restaurant URL or load demo data first.
                </p>
                <button
                  onClick={handleLoadDemo}
                  className="px-4 py-2 bg-emerald-600 text-white font-semibold text-xs rounded-xl"
                >
                  Load Demo Data
                </button>
              </div>
            ) : (
              <>
                <RestaurantPreview
                  restaurant={{
                    name: store.name,
                    description: store.description,
                    image: store.image,
                    address: store.address,
                    rating: store.rating,
                  }}
                  totalItems={allItems.length}
                  totalCategories={store.categories.length}
                  onUpdateRestaurant={(upd) => setStore({ ...store, ...upd })}
                />

                <MenuTable
                  items={allItems}
                  categories={categoriesList}
                  selectedItemIds={selectedItemIds}
                  onToggleSelectItem={handleToggleSelectItem}
                  onSelectAll={handleSelectAll}
                  onDeselectAll={handleDeselectAll}
                  onEditItem={(item) => {
                    setEditingItem(item);
                    setIsItemModalOpen(true);
                  }}
                  onDuplicateItem={handleDuplicateItem}
                  onDeleteItem={handleDeleteItem}
                  onAddNewItem={() => {
                    setEditingItem(null);
                    setIsItemModalOpen(true);
                  }}
                  onAddNewCategory={() => {
                    setEditingItem(null);
                    setIsItemModalOpen(true);
                  }}
                />

                <BulkActions
                  selectedCount={selectedItemIds.length}
                  categories={categoriesList}
                  onDeselectAll={handleDeselectAll}
                  onChangeCategory={handleBulkChangeCategory}
                  onSetAvailability={handleBulkSetAvailability}
                  onDeleteSelected={handleBulkDeleteSelected}
                />
              </>
            )}
          </div>
        )}

        {/* Tab 3: Generate & Export */}
        {activeTab === 'export' && (
          <div className="space-y-6">
            {!store ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center shadow-xs space-y-4">
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                  No Dataset Active
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Import a restaurant menu to configure dummy dataset generation and export.
                </p>
                <button
                  onClick={handleLoadDemo}
                  className="px-4 py-2 bg-emerald-600 text-white font-semibold text-xs rounded-xl"
                >
                  Load Demo Restaurant
                </button>
              </div>
            ) : (
              <ExportPanel
                store={store}
                selectedItemIds={selectedItemIds}
                onGenerateDummy={handleGenerateDummyData}
              />
            )}
          </div>
        )}

        {/* Tab 4: Import File & History */}
        {activeTab === 'file' && (
          <div className="space-y-6">
            <ImportPanel
              onImportSuccess={(newStore) => {
                setStore(newStore);
                setActiveTab('items');
              }}
            />

            <ImportHistory
              history={history}
              onRestoreHistory={(entry) => {
                if (entry.storeData) {
                  setStore(entry.storeData);
                  setActiveTab('items');
                }
              }}
              onClearHistory={() => {
                saveHistoryToLocal([]);
                setHistory([]);
              }}
            />
          </div>
        )}
      </main>

      {/* Item Modal Editor */}
      <MenuItemEditor
        isOpen={isItemModalOpen}
        item={editingItem}
        categories={categoriesList}
        onClose={() => setIsItemModalOpen(false)}
        onSave={handleSaveItem}
      />

      {/* Manual HTML Modal */}
      <ManualHtmlModal
        isOpen={isManualHtmlOpen}
        onClose={() => setIsManualHtmlOpen(false)}
        onParseHtml={handleParseManualHtml}
      />

      {/* Documentation Modal */}
      <DocModal isOpen={isDocOpen} onClose={() => setIsDocOpen(false)} />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        useMock={useMock}
        onToggleMock={setUseMock}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* Clear Confirmation Modal */}
      {isClearConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                Clear current project?
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              This will remove all current menu data and user edits. This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setIsClearConfirmOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleClearProject}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors"
              >
                Clear Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
