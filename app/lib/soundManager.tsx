export function getVolume() {
    const saved = localStorage.getItem("volume");
    return saved ? Number(saved) : 1;
}

export function setVolume(volume: number) {
    localStorage.setItem("volume", volume.toString());
}
