import { PageShellServer as PageShell } from "@/shared/ui/PageShellServer";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Prose } from "@/shared/ui/Prose";

export const metadata = {
  title: "Политика конфиденциальности",
  description: "Как фабрика «Исток-мебель» обрабатывает персональные данные посетителей.",
};

export default function PrivacyPage() {
  return (
    <PageShell crumbs={[{ label: "Политика конфиденциальности" }]}>
      <PageHeader
        eyebrow="Юридическое"
        title="Политика конфиденциальности"
      />
      <Prose size="base">
        <p>
          Настоящая Политика конфиденциальности определяет порядок обработки и
          защиты персональных данных физических лиц, оставляющих заявки через сайт
          istokmebel.by.
        </p>

        <h2>Какие данные собираем</h2>
        <ul>
          <li>Имя</li>
          <li>Телефон</li>
          <li>Email (опционально)</li>
          <li>Текст заявки</li>
        </ul>

        <h2>Зачем</h2>
        <p>
          Чтобы связаться с вами по вашей заявке, выставить счёт и согласовать
          условия поставки.
        </p>

        <h2>Хранение</h2>
        <p>
          Данные хранятся в системах учёта компании и не передаются третьим лицам,
          кроме случаев, предусмотренных законодательством Республики Беларусь.
        </p>

        <h2>Контакт</h2>
        <p>
          По вопросам обработки персональных данных — istok-mebel@mail.ru.
        </p>
      </Prose>
    </PageShell>
  );
}
