// File ini akan secara otomatis menambahkan 'user' ke tipe Request Express
declare global {
  namespace Express {
    interface Request {
      user?: { // Properti 'user' ini akan kita isi di middleware
        id: string;
        email: string;
      };
    }
  }
}

// Baris ini diperlukan agar file ini dianggap sebagai module
export {};