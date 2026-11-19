/**
 * 对象池：对象复用，减少 GC 压力
 */
export default class Pool {
  constructor() {
    this._pool = [];
  }

  get(ctor) {
    return this._pool.length > 0 ? this._pool.pop() : new ctor();
  }

  release(obj) {
    this._pool.push(obj);
  }

  get size() {
    return this._pool.length;
  }
}
