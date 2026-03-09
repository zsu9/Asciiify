import { AsciiConverter } from "@/components/ascii-converter";

const faq = [
  {
    question: "这个 ASCII 转换器是怎么工作的？",
    answer:
      "应用会在浏览器中读取图片像素，计算亮度后映射为字符，生成多行 ASCII 文本。",
  },
  {
    question: "我的图片会上传到服务器吗？",
    answer:
      "不会。所有转换都在本地浏览器完成，图片不会离开你的设备。",
  },
  {
    question: "支持哪些图片格式？",
    answer: "目前支持 JPG、PNG 和 WEBP。",
  },
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <p className="eyebrow">免费在线工具</p>
        <h1>即时将图片转换为 ASCII 字符画</h1>
        <p>
          上传图片后即可实时生成 ASCII 文本，支持调节宽度和字符集，并可一键复制或下载。
        </p>
      </section>

      <AsciiConverter />

      <section className="content-grid">
        <article>
          <h2>为什么使用这个 ASCII 生成器？</h2>
          <p>
            转换速度快、结果清晰，且全程浏览器本地处理。你可以自由控制输出宽度、字符集和明暗反转，快速得到可用文本结果。
          </p>
        </article>
        <article>
          <h2>适用场景</h2>
          <p>
            可用于终端横幅、复古风视觉、文本艺术原型、头像字符化等创作和开发场景。
          </p>
        </article>
      </section>

      <section className="faq">
        <h2>常见问题</h2>
        {faq.map((item) => (
          <details key={item.question}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>
    </main>
  );
}
