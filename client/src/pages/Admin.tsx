import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useProducts, useCreateProduct, useDeleteProduct } from "@/hooks/use-products";
import { Lock, LogOut, Trash2, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { formatCurrency } from "@/lib/utils";
import { insertProductSchema } from "@shared/schema";
import toast from "react-hot-toast";

// Login Component
function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const [pass, setPass] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pass === "Wahid2026#$") {
      onLogin();
    } else {
      setError(true);
      setPass("");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="w-full max-w-xs p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 flex items-center justify-center mx-auto mb-6">
          <Lock className="w-8 h-8 text-cyan-500" />
        </div>
        <h2 className="text-xl font-bold text-white text-center mb-6">ورود به پنل مدیریت</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="password"
            placeholder="رمز عبور"
            className="bg-slate-950 border-slate-800 text-center tracking-widest"
            value={pass}
            onChange={(e) => {
              setPass(e.target.value);
              setError(false);
            }}
          />
          {error && <p className="text-red-500 text-xs text-center font-bold">رمز عبور اشتباه است</p>}
          <Button type="submit" className="w-full bg-cyan-500 text-black hover:bg-cyan-400 font-bold">
            ورود
          </Button>
        </form>
      </div>
    </div>
  );
}

// Main Admin Component
export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { data: products } = useProducts();
  const createMutation = useCreateProduct();
  const deleteMutation = useDeleteProduct();

  // Extend schema for frontend validation (coerce strings to numbers)
  const formSchema = insertProductSchema.extend({
    price: z.coerce.number().min(1, "قیمت باید بیشتر از ۰ باشد"),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      price: undefined,
      image: "",
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    const promise = new Promise((resolve, reject) => {
      createMutation.mutate(data, {
        onSuccess: () => {
          form.reset();
          resolve(true);
        },
        onError: (err) => {
          reject(err);
        }
      });
    });

    toast.promise(promise, {
      loading: 'در حال ثبت محصول...',
      success: 'محصول جدید با موفقیت اضافه شد',
      error: 'خطا در ثبت محصول',
    }, {
      style: {
        borderRadius: '12px',
        background: '#0f172a',
        color: '#fff',
        border: '1px solid #1e293b'
      }
    });
  };

  if (!isAuthenticated) {
    return <AdminLogin onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="py-12 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-black text-white">پنل مدیریت</h1>
        <Button 
          variant="outline" 
          onClick={() => setIsAuthenticated(false)}
          className="border-red-500/20 text-red-500 hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut className="w-4 h-4 ml-2" />
          خروج
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add Product Form */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 p-6 rounded-3xl bg-slate-900 border border-slate-800">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-cyan-500" />
              افزودن محصول
            </h2>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-slate-400">عنوان محصول</FormLabel>
                      <FormControl>
                        <Input placeholder="مثلا: اشتراک یک ماهه اسپاتیفای" {...field} className="bg-slate-950 border-slate-800" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-slate-400">قیمت (تومان)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="0" {...field} className="bg-slate-950 border-slate-800" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="image"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-slate-400">لینک تصویر</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." value={field.value || ""} onChange={field.onChange} className="bg-slate-950 border-slate-800 ltr-input text-left" dir="ltr" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-slate-400">توضیحات</FormLabel>
                      <FormControl>
                        <Textarea placeholder="ویژگی‌های محصول..." {...field} className="bg-slate-950 border-slate-800 min-h-[100px]" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  disabled={createMutation.isPending}
                  className="w-full bg-cyan-500 text-black hover:bg-cyan-400 font-bold"
                >
                  {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "افزودن محصول"}
                </Button>
              </form>
            </Form>
          </div>
        </div>

        {/* Product List */}
        <div className="lg:col-span-2">
          <div className="rounded-3xl bg-slate-900/50 border border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-800 bg-slate-900">
              <h2 className="text-xl font-bold text-white">لیست محصولات ({products?.length || 0})</h2>
            </div>
            
            <div className="divide-y divide-slate-800">
              {products?.length === 0 ? (
                <div className="p-8 text-center text-slate-500">هیچ محصولی ثبت نشده است</div>
              ) : (
                products?.map((product) => (
                  <div key={product.id} className="p-4 flex items-center gap-4 hover:bg-slate-800/50 transition-colors">
                    <div className="w-16 h-16 rounded-lg bg-slate-950 overflow-hidden shrink-0">
                      {product.image && (
                        <img src={product.image} alt="" className="w-full h-full object-cover" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-white truncate">{product.title}</h3>
                      <div className="text-cyan-500 text-sm">{formatCurrency(product.price)} تومان</div>
                    </div>

                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => {
                        if (confirm('آیا از حذف این محصول اطمینان دارید؟')) {
                          const promise = new Promise((resolve, reject) => {
                            deleteMutation.mutate(product.id, {
                              onSuccess: () => resolve(true),
                              onError: (err) => reject(err),
                            });
                          });
                          
                          toast.promise(promise, {
                            loading: 'در حال حذف...',
                            success: 'محصول حذف شد',
                            error: 'خطا در حذف محصول',
                          }, {
                            style: {
                              borderRadius: '12px',
                              background: '#0f172a',
                              color: '#fff',
                              border: '1px solid #1e293b'
                            }
                          });
                        }
                      }}
                      disabled={deleteMutation.isPending}
                      className="text-slate-500 hover:text-red-500 hover:bg-red-500/10"
                    >
                      {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-5 h-5" />}
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
