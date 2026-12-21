import type { ReactiveControllerHost } from 'lit'

/** A value loaded asynchronously per key; the host re-renders once the value of the current key arrives. */
export class AsyncValue<T> {
  private key: string | null = null
  private value: T | undefined

  public constructor(private readonly host: ReactiveControllerHost) {}

  /** Returns the value of `key`, or undefined while it is loading, starting the load when the key changed. */
  public get(key: string, load: () => Promise<T>): T | undefined {
    if (key !== this.key) {
      this.key = key
      this.value = undefined
      void load()
        .then((value) => {
          if (this.key !== key) return
          this.value = value
          this.host.requestUpdate()
        })
    }
    return this.value
  }
}
