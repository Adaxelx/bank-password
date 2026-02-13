// app.ts
import readline from "readline";

function getCharactersAtPositions(text: string, positions: number[]): string {
  return positions
    .map((pos) => {
      const index = pos - 1;

      if (index < 0 || index >= text.length) {
        throw new Error(`Pozycja ${pos} jest poza zakresem.`);
      }

      return text[index];
    })
    .join("");
}

// Funkcja do ukrytego wprowadzania hasła
function askHidden(query: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    process.stdout.write(query);

    // wyłączamy echo znaków
    const stdin = process.stdin;
    stdin.setRawMode(true);

    let input = "";

    stdin.on("data", (char: Buffer) => {
      const key = char.toString();

      if (key === "\r" || key === "\n") {
        stdin.setRawMode(false);
        rl.close();
        process.stdout.write("\n");
        resolve(input);
      } else if (key === "\u0003") {
        // CTRL+C
        process.exit();
      } else if (key === "\u007f") {
        // backspace
        input = input.slice(0, -1);
      } else {
        input += key;
      }
    });
  });
}

async function main() {
  const password = await askHidden("Podaj hasło: ");

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.question(
    "Podaj pozycje oddzielone przecinkami (np. 1,3,5): ",
    (positionsInput) => {
      const positions = positionsInput
        .split(",")
        .map((p) => parseInt(p.trim(), 10));

      try {
        const result = getCharactersAtPositions(password, positions);
        console.log("Wymagane znaki:", result);
      } catch (error) {
        console.error("Błąd:", (error as Error).message);
      }

      rl.close();
    },
  );
}

main();
