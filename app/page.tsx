import BarChartRace from "./components/BarChartRace";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div className={styles.header}>
          <p className={styles.kicker}>Next.js + D3.js</p>
          <h1>Bar Chart Race Demo</h1>
          <p className={styles.description}>
            年次データをもとに、カテゴリ別の値が順位変動しながら更新されるアニメーション例です。
          </p>
        </div>
        <div className={styles.chartCard}>
          <BarChartRace />
        </div>
      </main>
    </div>
  );
}
