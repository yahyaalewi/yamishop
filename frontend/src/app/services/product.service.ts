import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, map, switchMap } from 'rxjs';

export interface Product {
  _id: string;
  name: string;
  nameFr?: string;
  nameAr?: string;
  description: string;
  descriptionFr?: string;
  descriptionAr?: string;
  price: number;
  oldPrice?: number;
  category: string;
  imageUrl: string;
  images?: string[];
  features?: string[];
  featuresFr?: string[];
  featuresAr?: string[];
  colors?: string[];
  sizes?: string[];
  stock: number;
  gender?: 'homme' | 'femme' | 'unisexe';
  rating?: number;
  numReviews?: number;
  isFeatured?: boolean;
  shippingPrice?: number;
  views?: number;
  storeId?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = window.location.hostname === 'localhost' 
    ? 'http://localhost:5000/api/products' 
    : 'https://yamishop-api.onrender.com/api/products';

  constructor(private http: HttpClient) { }

  getImageUrl(imageSource: any): string {
    // If no source is provided at all
    if (!imageSource) return 'https://via.placeholder.com/800x800.png?text=Bient%C3%B4t+Disponible';

    // Sometimes the whole product object is passed instead of just the URL
    const url = typeof imageSource === 'string' ? imageSource : (imageSource.imageUrl || imageSource.image);

    if (!url) return 'https://via.placeholder.com/800x800.png?text=Bient%C3%B4t+Disponible';

    // If it's already an absolute URL (e.g., Unsplash), return it as is
    if (url.startsWith('http')) return url;

    // If it's a base64 string
    if (url.startsWith('data:image')) return url;

    // Standardize the relative path
    const cleanPath = url.startsWith('/') ? url : `/${url}`;

    // Point to Render in production, localhost in dev
    const backendBase = window.location.hostname === 'localhost' 
      ? 'http://localhost:5000' 
      : 'https://yamishop-api.onrender.com';

    return `${backendBase}${cleanPath}`;
  }

  getProducts(storeId?: string): Observable<Product[]> {
    let url = this.apiUrl;
    if (storeId) {
      url += `?storeId=${storeId}`;
    }
    return this.http.get<{ data: Product[] }>(url).pipe(
      map(response => response.data)
    );
  }

  getProductById(id: string): Observable<Product> {
    return this.http.get<{ data: Product }>(`${this.apiUrl}/${id}`).pipe(
      map(response => response.data)
    );
  }

  createProduct(product: Partial<Product>): Observable<any> {
    return this.http.post(this.apiUrl, product);
  }

  updateProduct(id: string, product: Partial<Product>): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, product);
  }

  deleteProduct(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  uploadImage(file: File): Observable<{ url: string }> {
    return from(this.compressImageIfNeeded(file)).pipe(
      switchMap((preparedFile) => {
        const formData = new FormData();
        formData.append('image', preparedFile);

        let token = localStorage.getItem('token');
        if (!token) {
          const storedUser = localStorage.getItem('yamishop_user');
          if (storedUser) {
            try {
              const user = JSON.parse(storedUser);
              token = user.token;
            } catch (e) {}
          }
        }

        const headers = token ? { headers: { 'Authorization': `Bearer ${token}` } } : {};
        const uploadUrl = window.location.hostname === 'localhost'
          ? 'http://localhost:5000/api/uploads'
          : 'https://yamishop-api.onrender.com/api/uploads';

        return this.http.post<{ url: string }>(uploadUrl, formData, headers);
      })
    );
  }

  /**
   * Compresses & resizes large images (> 1.2 MB or > 1400px) on the client
   * so uploads are fast and never hit Cloudinary's 10MB limit.
   * Falls back to the original file if decoding fails.
   */
  private compressImageIfNeeded(file: File): Promise<File> {
    if (!file.type.startsWith('image/') || file.type === 'image/gif') {
      return Promise.resolve(file);
    }

    return new Promise((resolve) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const MAX_DIM = 1400;
        let { width, height } = img;

        if (file.size <= 1.2 * 1024 * 1024 && width <= MAX_DIM && height <= MAX_DIM) {
          resolve(file);
          return;
        }

        if (width > MAX_DIM || height > MAX_DIM) {
          const ratio = Math.min(MAX_DIM / width, MAX_DIM / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            const baseName = file.name.replace(/\.[^.]+$/, '') || 'photo';
            resolve(new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' }));
          },
          'image/jpeg',
          0.85
        );
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      };

      img.src = objectUrl;
    });
  }
}
