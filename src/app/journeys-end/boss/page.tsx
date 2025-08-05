"use client";
import { useEffect, useState } from "react";

interface Coins {
  platinum?: number;
  gold?: number;
  silver?: number;
  copper?: number;
}

interface ItemDrop {
  name: string;
  rate: number;
  amount?: string | number;
  "in-API-ID"?: number;
  desc?: string;
}

type DropItem = ItemDrop | DropGroup;

interface DropGroup {
  desc?: string;
  [key: string]: ItemDrop | string | number | undefined;
}

interface Drops {
  coins: Coins;
  items: Record<string, DropItem>;
}

interface BossStats {
  "max-life": number;
  defense: number;
  damage: number;
  "knockback-resist": string;
  "ai-type"?: string;
  Environment: string[];
  type: string[];
  immunity: string[];
  drops?: Drops;
}

interface BossData {
  BossName: string;
  stage: string;
  classicStats: BossStats;
  expertStats: BossStats;
  masterStats?: BossStats;
  sounds?: {
    Hurt?: string;
    Killed?: string;
  };
  "internal-npc-id"?: number;
  quote?: string;
}

export default function TerrariaBoss145() {
  const [bossArr, setBossArr] = useState<BossData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStageByBoss, setSelectedStageByBoss] = useState<
    Record<number, "classicStats" | "expertStats" | "masterStats">
  >({});

  useEffect(() => {
    fetch("https://ultimate-terraria-guide-db.vercel.app/145/bosses")
      .then((res) => res.json())
      .then((data: BossData[]) => {
        setBossArr(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching boss data:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading bosses...</p>;

  function renderDrops(drops: Drops | undefined) {
    if (!drops) return null;
    return (
      <>
        <p>
          Coins:{" "}
          {[
            ["platinum", drops.coins.platinum],
            ["gold", drops.coins.gold],
            ["silver", drops.coins.silver],
            ["copper", drops.coins.copper],
          ]
            .filter(([, val]) => val !== undefined && val !== 0)
            .map(([coin, val]) => `${val} ${coin}`)
            .join(", ")}
        </p>
        <p>Items:</p>
        <ul>
          {Object.entries(drops.items).map(([key, drop], i) => {
            if ("name" in drop) {
              return (
                <li key={i}>
                  {drop.name} — {drop.rate}%
                  {"amount" in drop && drop.amount ? ` x${drop.amount}` : ""}
                  {"desc" in drop && drop.desc ? ` (${drop.desc})` : ""}
                </li>
              );
            } else {
              return (
                <li key={i}>
                  {drop.desc && <strong>{drop.desc}</strong>}
                  <ul>
                    {Object.entries(drop).map(([subKey, subDrop], j) => {
                      if (
                        typeof subDrop === "object" &&
                        subDrop !== null &&
                        "name" in subDrop &&
                        typeof subDrop.name === "string"
                      ) {
                        return (
                          <li key={j}>
                            {subDrop.name} — {subDrop.rate}%
                            {"amount" in subDrop && subDrop.amount
                              ? ` x${subDrop.amount}`
                              : ""}
                            {"desc" in subDrop && subDrop.desc
                              ? ` (${subDrop.desc})`
                              : ""}
                          </li>
                        );
                      }
                      return null;
                    })}
                  </ul>
                </li>
              );
            }
          })}
        </ul>
      </>
    );
  }

  function renderStats(stats: BossStats) {
    return (
      <>
        <p>Max Life: {stats["max-life"]}</p>
        <p>Defense: {stats.defense}</p>
        <p>Damage: {stats.damage}</p>
        <p>Knockback Resist: {stats["knockback-resist"]}</p>
        {stats["ai-type"] && <p>AI Type: {stats["ai-type"]}</p>}
        <p>Environment: {stats.Environment.join(", ")}</p>
        <p>Type: {stats.type.join(", ")}</p>
        <p>Immunities: {stats.immunity.join(", ") || "None"}</p>
        {renderDrops(stats.drops)}
      </>
    );
  }

  return (
    <div>
      <h1>Terraria Bosses</h1>
      {bossArr.map((boss, index) => {
        const selectedStage = selectedStageByBoss[index] || "classicStats";
        const stats = boss[selectedStage];
        if (!stats) return null;
        return (
          <div
            key={index}
            style={{
              marginBottom: 30,
              borderBottom: "1px solid #ccc",
              paddingBottom: 20,
            }}>
            <h2>{boss.BossName}</h2>
            <p>Stage: {boss.stage}</p>
            <div>
              <button
                onClick={() =>
                  setSelectedStageByBoss((prev) => ({
                    ...prev,
                    [index]: "classicStats",
                  }))
                }>
                Classic
              </button>
              <button
                onClick={() =>
                  setSelectedStageByBoss((prev) => ({
                    ...prev,
                    [index]: "expertStats",
                  }))
                }>
                Expert
              </button>
              <button
                onClick={() =>
                  setSelectedStageByBoss((prev) => ({
                    ...prev,
                    [index]: "masterStats",
                  }))
                }>
                Master
              </button>
            </div>
            {renderStats(stats)}
          </div>
        );
      })}
    </div>
  );
}
