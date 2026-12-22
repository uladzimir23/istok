import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router";
import {
  Button,
  Callout,
  FormCard,
  FormField,
  Input,
  Logo,
} from "@istok/design-system";
import { useAuth } from "@/app/auth";
import styles from "./LoginPage.module.scss";

const schema = z.object({
  email: z.string().email("Введите корректный email"),
  password: z.string().min(1, "Введите пароль"),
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
    <div className={styles.root}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <Logo size={32} />
          <h1 className={styles.title}>Исток — Панель управления</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <FormCard>
            <FormField label="Email" error={errors.email?.message}>
              <Input
                {...register("email")}
                type="email"
                placeholder="admin@istokmebel.by"
                autoComplete="email"
                data-invalid={!!errors.email || undefined}
              />
            </FormField>
            <FormField label="Пароль" error={errors.password?.message}>
              <Input
                {...register("password")}
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                data-invalid={!!errors.password || undefined}
              />
            </FormField>
          </FormCard>

          {errors.root && (
            <Callout variant="danger" style={{ marginTop: 12 }}>
              {errors.root.message}
            </Callout>
          )}

          <Button
            type="submit"
            variant="primary"
            block
            loading={isLoading}
            style={{ marginTop: 16 }}
          >
            Войти
          </Button>
        </form>
      </div>
    </div>
  );
}
