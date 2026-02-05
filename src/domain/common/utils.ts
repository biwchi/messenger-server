export function temporaryId() {
  return -Math.floor(Math.random() * 10000000)
}

export function isTemporaryId(id: number) {
  return id < 0
}