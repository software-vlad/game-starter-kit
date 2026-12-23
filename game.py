"""Game starter kit — minimal pygame-style loop (no external deps)."""
import time


class Player:
    def __init__(self, x: int = 0, y: int = 0) -> None:
        self.x = x
        self.y = y
        self.speed = 1


class Game:
    def __init__(self) -> None:
        self.player = Player()
        self.running = True
        self.frames = 0

    def handle_input(self) -> None:
        keys = __import__("sys").argv
        if "--up" in keys:
            self.player.y -= self.player.speed
        if "--down" in keys:
            self.player.y += self.player.speed
        if "--left" in keys:
            self.player.x -= self.player.speed
        if "--right" in keys:
            self.player.x += self.player.speed

    def update(self) -> None:
        self.frames += 1

    def render(self) -> None:
        print(f"Player: ({self.player.x}, {self.player.y}) | Frame: {self.frames}")

    def run(self) -> None:
        while self.running:
            self.handle_input()
            self.update()
            self.render()
            time.sleep(0.016)


if __name__ == "__main__":
    Game().run()
