import { Component, OnInit, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService, Product } from '../services/product.service';
import { StoreService, Store } from '../services/store.service';
import { LanguageService } from '../services/language.service';
import { CartService } from '../services/cart.service';
import { NotificationService } from '../services/notification.service';
import { AutoTranslatePipe } from '../pipes/auto-translate.pipe';

@Component({
  selector: 'app-store-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, AutoTranslatePipe],
  template: `
    <div class="min-h-screen bg-slate-50 pb-16">

      <!-- Loading -->
      <div *ngIf="loadingStore()" class="flex flex-col justify-center items-center py-36 gap-3">
        <div class="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
        <p class="text-xs font-bold text-slate-400 uppercase tracking-widest">{{ lang.translate('common.loading') }}</p>
      </div>

      <!-- Not found -->
      <div *ngIf="error()" class="flex flex-col items-center justify-center py-32 px-4 text-center">
        <div class="w-20 h-20 rounded-3xl bg-slate-100 flex items-center justify-center text-4xl mb-4">🏪</div>
        <h3 class="text-2xl font-black text-slate-900 mb-2">
          {{ lang.isRTL() ? 'المتجر غير موجود' : 'Boutique introuvable' }}
        </h3>
        <p class="text-slate-500 mb-6 max-w-md text-sm">
          {{ lang.isRTL() ? 'هذا المتجر غير متوفر حالياً.' : 'Cette boutique n\\'existe pas ou n\\'est plus disponible.' }}
        </p>
        <a routerLink="/home" class="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dark transition-all no-underline shadow-md">
          {{ lang.isRTL() ? 'العودة للرئيسية' : 'Retour à l\\'accueil' }}
        </a>
      </div>

      <div *ngIf="!loadingStore() && store() && !error()">

        <!-- ======================================================= -->
        <!-- HERO STORE HEADER                                       -->
        <!-- ======================================================= -->
        <div class="relative bg-gradient-to-br from-slate-900 via-primary-dark to-slate-950 text-white overflow-hidden">
          <!-- Decorative ambient blobs -->
          <div class="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"></div>
          <div class="absolute -bottom-24 -left-24 w-80 h-80 bg-primary-light/25 rounded-full blur-3xl pointer-events-none"></div>

          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 sm:py-12 relative z-10">

            <!-- Breadcrumb / Back -->
            <div class="mb-6 flex items-center justify-between gap-3">
              <a routerLink="/home" class="inline-flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white bg-white/10 hover:bg-white/15 px-3.5 py-2 rounded-xl backdrop-blur-sm transition-all no-underline">
                <svg class="w-4 h-4" [class.rotate-180]="lang.isRTL()" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
                </svg>
                <span>{{ lang.isRTL() ? 'العودة للمتجر' : 'Retour à la boutique' }}</span>
              </a>

              <button (click)="shareStore()" class="inline-flex items-center gap-2 px-4 py-2 bg-white/15 hover:bg-white/25 text-white rounded-xl font-bold text-xs backdrop-blur-sm border border-white/15 transition-all cursor-pointer active:scale-95">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                <span>{{ lang.isRTL() ? 'مشاركة' : 'Partager' }}</span>
              </button>
            </div>

            <!-- Main Store Identity -->
            <div class="flex flex-col md:flex-row items-center md:items-end gap-6 sm:gap-8">
              <!-- Logo -->
              <div class="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl bg-white shadow-2xl overflow-hidden flex items-center justify-center text-4xl font-black text-primary shrink-0 ring-4 ring-white/20">
                <img *ngIf="store()?.logo" [src]="productService.getImageUrl(store()!.logo!)" [alt]="store()?.name" class="w-full h-full object-cover">
                <span *ngIf="!store()?.logo">{{ store()?.name?.charAt(0)?.toUpperCase() || '🏪' }}</span>
              </div>

              <!-- Info -->
              <div class="flex-1 text-center md:text-start min-w-0">
                <div class="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-400/30 mb-3">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>{{ lang.isRTL() ? 'متجر موثق' : 'Boutique Vérifiée' }}</span>
                </div>

                <h1 class="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white m-0 mb-2">
                  {{ store()?.name | autoTranslate }}
                </h1>
                <p class="text-slate-300 text-sm sm:text-base font-medium max-w-2xl mb-4 leading-relaxed">
                  {{ (store()?.description || (lang.isRTL() ? 'اكتشف منتجاتنا الحصرية بأفضل الأسعار' : 'Découvrez nos produits exclusifs sélectionnés avec soin.')) | autoTranslate }}
                </p>

                <!-- Contact & Trust Pills -->
                <div class="flex flex-wrap items-center justify-center md:justify-start gap-2.5 text-xs font-bold">
                  <div *ngIf="store()?.address" class="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-white/10 text-slate-100">
                    <span>📍</span>
                    <span>{{ store()?.address }}</span>
                  </div>
                  <a *ngIf="store()?.phone" [href]="'tel:' + store()?.phone" class="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-white/10 text-white no-underline transition-colors">
                    <span>📞</span>
                    <span dir="ltr">{{ store()?.phone }}</span>
                  </a>
                  <div class="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-white/10 text-emerald-300">
                    <span>📦</span>
                    <span>{{ products().length }} {{ lang.isRTL() ? 'منتج' : (products().length > 1 ? 'articles' : 'article') }}</span>
                  </div>
                  <div class="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-white/10 text-amber-300">
                    <span>🚚</span>
                    <span>{{ lang.isRTL() ? 'الدفع عند الاستلام' : 'Paiement à la livraison' }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ======================================================= -->
        <!-- ORGANIZED CATALOG SECTION                               -->
        <!-- ======================================================= -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">

          <!-- Filter & Search Toolbar -->
          <div class="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs mb-8 space-y-4">
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <!-- Search inside store -->
              <div class="relative flex-1">
                <svg class="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
                <input
                  type="text"
                  [ngModel]="searchQuery()"
                  (ngModelChange)="searchQuery.set($event)"
                  [placeholder]="lang.isRTL() ? 'ابحث داخل المتجر...' : 'Rechercher dans cette boutique...'"
                  class="w-full ps-10 pe-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                >
              </div>

              <!-- Sort select -->
              <div class="flex items-center gap-2 shrink-0">
                <select
                  [ngModel]="sortBy()"
                  (ngModelChange)="sortBy.set($event)"
                  class="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer">
                  <option value="newest">{{ lang.isRTL() ? 'الأحدث' : 'Plus récents' }}</option>
                  <option value="price_asc">{{ lang.isRTL() ? 'السعر: الأقل أولاً' : 'Prix croissant' }}</option>
                  <option value="price_desc">{{ lang.isRTL() ? 'السعر: الأعلى أولاً' : 'Prix décroissant' }}</option>
                  <option value="rating">{{ lang.isRTL() ? 'الأعلى تقييماً' : 'Mieux notés' }}</option>
                </select>
              </div>
            </div>

            <!-- Category Pills -->
            <div *ngIf="storeCategories().length > 1" class="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              <button
                (click)="selectedCategory.set(null)"
                [ngClass]="selectedCategory() === null ? 'bg-primary text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
                class="px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border-none cursor-pointer transition-all shrink-0">
                {{ lang.isRTL() ? 'الكل' : 'Tout' }} ({{ products().length }})
              </button>

              <button
                *ngFor="let cat of storeCategories()"
                (click)="selectedCategory.set(cat)"
                [ngClass]="selectedCategory() === cat ? 'bg-primary text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
                class="px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border-none cursor-pointer transition-all shrink-0">
                {{ lang.translateCategory(cat) }}
              </button>
            </div>
          </div>

          <!-- Loading Products -->
          <div *ngIf="loadingProducts()" class="flex justify-center items-center py-20">
            <div class="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          </div>

          <!-- Empty State -->
          <div *ngIf="!loadingProducts() && filteredProducts().length === 0" class="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200 px-4">
            <div class="text-5xl mb-3 opacity-30">📦</div>
            <h3 class="text-lg font-black text-slate-900 mb-1">
              {{ lang.isRTL() ? 'لا توجد منتجات' : 'Aucun produit trouvé' }}
            </h3>
            <p class="text-slate-400 font-medium text-sm mb-4">
              {{ searchQuery() || selectedCategory() ? (lang.isRTL() ? 'جرب تغيير الفلتر أو البحث.' : 'Essayez de modifier votre recherche ou catégorie.') : (lang.isRTL() ? 'لم يضف هذا المتجر منتجات بعد.' : 'Cette boutique n\\'a pas encore ajouté de produits.') }}
            </p>
            <button *ngIf="searchQuery() || selectedCategory()" (click)="resetFilters()" class="px-5 py-2.5 bg-primary text-white rounded-xl text-xs font-bold border-none cursor-pointer">
              {{ lang.translate('shop.reset_filters') }}
            </button>
          </div>

          <!-- Products Grid -->
          <div *ngIf="!loadingProducts() && filteredProducts().length > 0" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
            <div *ngFor="let product of filteredProducts()" class="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/70 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden group flex flex-col">

              <!-- Image Container -->
              <div class="relative aspect-square overflow-hidden bg-slate-100 cursor-pointer" [routerLink]="['/product', product._id]">
                <img [src]="productService.getImageUrl(product.imageUrl)" [alt]="lang.localized(product, 'name')" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">

                <!-- Discount Badge -->
                <span *ngIf="product.oldPrice && product.oldPrice > product.price"
                      class="absolute top-2.5 start-2.5 px-2.5 py-1 rounded-lg bg-terracotta text-white text-[10px] font-black shadow-sm">
                  -{{ getDiscountPercent(product) }}%
                </span>

                <!-- Rating Pill -->
                <span *ngIf="(product.rating || 0) > 0"
                      class="absolute bottom-2.5 start-2.5 px-2 py-0.5 rounded-lg bg-white/90 backdrop-blur-sm text-slate-800 text-[10px] font-black flex items-center gap-1 shadow-xs">
                  <span class="text-amber-400">★</span>
                  <span>{{ product.rating | number:'1.1-1' }}</span>
                </span>

                <!-- Out of stock overlay -->
                <div *ngIf="(product.stock || 0) === 0" class="absolute inset-0 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center">
                  <span class="px-3 py-1 bg-white/95 text-slate-900 rounded-full text-[10px] font-black uppercase tracking-wider">
                    {{ lang.translate('product.stock_finished') }}
                  </span>
                </div>
              </div>

              <!-- Info Body -->
              <div class="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
                <div class="cursor-pointer" [routerLink]="['/product', product._id]">
                  <p class="text-[10px] text-slate-400 font-black uppercase tracking-widest truncate m-0 mb-1">
                    {{ lang.translateCategory(product.category) }}
                  </p>
                  <h3 class="font-bold text-slate-900 text-xs sm:text-sm line-clamp-2 leading-snug m-0 group-hover:text-primary transition-colors">
                    {{ lang.localized(product, 'name') }}
                  </h3>
                </div>

                <!-- Price & Add to cart -->
                <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div class="min-w-0">
                    <span class="font-black text-primary text-sm sm:text-base block leading-tight">
                      {{ product.price | number }} <span class="text-[10px] font-bold">MRU</span>
                    </span>
                    <span *ngIf="product.oldPrice && product.oldPrice > product.price" class="text-[10px] text-slate-400 line-through font-semibold">
                      {{ product.oldPrice | number }} MRU
                    </span>
                  </div>

                  <button
                    (click)="addToCart(product, $event)"
                    [disabled]="(product.stock || 0) === 0"
                    [title]="lang.translate('product.add_to_cart')"
                    class="w-9 h-9 sm:w-10 sm:h-10 bg-terracotta hover:bg-terracotta-dark text-white rounded-xl flex items-center justify-center shadow-md shadow-terracotta/25 transition-all border-none cursor-pointer active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed shrink-0">
                    <svg class="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  `,
  styles: [`
    .scrollbar-none::-webkit-scrollbar { display: none; }
    .scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }
  `]
})
export class StoreDetailsComponent implements OnInit {
  storeId = '';
  store = signal<Store | null>(null);
  products = signal<Product[]>([]);
  loadingStore = signal(true);
  loadingProducts = signal(false);
  error = signal(false);

  // Filters
  searchQuery = signal('');
  selectedCategory = signal<string | null>(null);
  sortBy = signal<'newest' | 'price_asc' | 'price_desc' | 'rating'>('newest');

  storeService = inject(StoreService);
  productService = inject(ProductService);
  cartService = inject(CartService);
  notificationService = inject(NotificationService);
  lang = inject(LanguageService);
  route = inject(ActivatedRoute);

  storeCategories = computed(() => {
    const cats = new Set<string>();
    for (const p of this.products()) {
      if (p.category) cats.add(p.category);
    }
    return Array.from(cats);
  });

  filteredProducts = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const cat = this.selectedCategory();
    const sort = this.sortBy();

    let list = this.products().filter(p => {
      if (cat && p.category !== cat) return false;
      if (q) {
        const hay = `${p.name} ${p.nameFr || ''} ${p.nameAr || ''} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === 'price_asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sort === 'rating') {
      list = [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return list;
  });

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.storeId = params.get('id') || '';
      if (this.storeId) {
        this.loadStore();
      } else {
        this.error.set(true);
        this.loadingStore.set(false);
      }
    });
  }

  loadStore() {
    this.loadingStore.set(true);
    this.error.set(false);
    this.storeService.getPublicStoreById(this.storeId).subscribe({
      next: (st) => {
        this.store.set(st);
        this.loadingStore.set(false);
        this.loadProducts();
      },
      error: () => {
        this.error.set(true);
        this.loadingStore.set(false);
      }
    });
  }

  loadProducts() {
    this.loadingProducts.set(true);
    this.productService.getProducts(this.storeId).subscribe({
      next: (prods) => {
        const storeProducts = prods.filter(p => p.storeId === this.storeId);
        this.products.set(storeProducts);
        this.loadingProducts.set(false);
      },
      error: () => {
        this.loadingProducts.set(false);
      }
    });
  }

  resetFilters() {
    this.searchQuery.set('');
    this.selectedCategory.set(null);
    this.sortBy.set('newest');
  }

  getDiscountPercent(product: Product): number {
    if (!product.oldPrice || product.oldPrice <= product.price) return 0;
    return Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100);
  }

  addToCart(product: Product, event: Event) {
    event.stopPropagation();
    if ((product.stock || 0) === 0) return;
    this.cartService.addItem(product, 1);
    this.notificationService.show(`${this.lang.localized(product, 'name')}: ${this.lang.translate('msg.added_to_cart')}`);
  }

  shareStore() {
    const url = window.location.href;
    const name = this.store()?.name || 'Boutique';
    if (navigator.share) {
      navigator.share({
        title: name,
        text: `Découvrez la boutique ${name} sur YamiShop !`,
        url: url
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(url).then(() => {
        this.notificationService.show(this.lang.isRTL() ? 'تم نسخ رابط المتجر بنجاح!' : 'Lien de la boutique copié avec succès !');
      });
    }
  }
}
