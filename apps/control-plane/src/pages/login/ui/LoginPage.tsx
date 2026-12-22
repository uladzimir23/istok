import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router";
import { useAuth } from "@/app/auth";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
type FormData = z.infer<typeof schema>;

export function LoginPage() {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors }, setError } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: FormData) {
    try {
      await login(data.email, data.password);
      navigate("/products", { replace: true });
    } catch {
      setError("root", { message: "Неверный email или пароль" });
    }
  }

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
      <form onSubmit={handleSubmit(onSubmit)} style={{ display: "flex", flexDirection: "column", gap: 12, width: 300 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>Исток — Панель управления</h1>
        <div>
          <input {...register("email")} type="email" placeholder="Email" style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db" }} />
          {errors.email && <p style={{ color: "red", fontSize: 12 }}>{errors.email.message}</p>}
        </div>
        <div>
          <input {...register("password")} type="password" placeholder="Пароль" style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db" }} />
          {errors.password && <p style={{ color: "red", fontSize: 12 }}>{errors.password.message}</p>}
        </div>
        {errors.root && <p style={{ color: "red", fontSize: 12 }}>{errors.root.message}</p>}
        <button type="submit" disabled={isLoading} style={{ padding: "10px", cursor: "pointer" }}>
          {isLoading ? "Вход..." : "Войти"}
        </button>
      </form>
    </div>
  );
}
