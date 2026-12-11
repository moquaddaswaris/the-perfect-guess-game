import random


def play_game(low: int = 1, high: int = 100) -> None:
    """Run an interactive number guessing round between low and high."""
    target = random.randint(low, high)
    guesses = 0

    print(f"\nI've picked a number between {low} and {high}. Can you guess it?")

    while True:
        raw = input(f"Guess a number ({low}-{high}): ").strip()
        try:
            guess = int(raw)
        except ValueError:
            print("Please enter a valid whole number.")
            continue

        if guess < low or guess > high:
            print(f"Please stay within {low} to {high}.")
            continue

        guesses += 1
        if guess > target:
            print("Lower number please...")
        elif guess < target:
            print("Higher number please...")
        else:
            attempt_word = "attempt" if guesses == 1 else "attempts"
            print(
                f"\nCongratulations! You guessed the correct number ({target}) in {guesses} {attempt_word}!"
            )
            break


def main() -> None:
    """Entry point for the Perfect Guess CLI game."""
    print("=== The Perfect Guess Game ===")
    while True:
        play_game()
        again = input("\nPlay again? (y/n): ").strip().lower()
        if again not in ("y", "yes"):
            print("Thanks for playing!")
            break


if __name__ == "__main__":
    main()
