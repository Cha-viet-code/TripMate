import { onLateWriteFailure, runWrite } from '../../src/lib/firebase/write';

const tick = () => new Promise(resolve => setTimeout(resolve, 0));

describe('runWrite', () => {
  it('bị từ chối ngay thì trả lỗi, không báo muộn', async () => {
    const late = jest.fn();
    const off = onLateWriteFailure(late);
    const r = await runWrite(Promise.reject(new Error('x')), 1);
    await tick();
    expect(r.ok).toBe(false);
    expect(late).not.toHaveBeenCalled();
    off();
  });

  it('bị từ chối sau khi đã báo lưu xong thì gọi listener đúng một lần', async () => {
    const late = jest.fn();
    const removed = jest.fn();
    const off = onLateWriteFailure(late);
    onLateWriteFailure(removed)();
    let reject!: (e: Error) => void;
    const write = new Promise((_, r) => {
      reject = r;
    });
    expect(await runWrite(write, 1, 1)).toEqual({ ok: true, data: 1 });
    reject(new Error('x'));
    await tick();
    expect(late).toHaveBeenCalledTimes(1);
    expect(removed).not.toHaveBeenCalled();
    off();
  });

  it('đồng bộ muộn nhưng thành công thì không báo gì', async () => {
    const late = jest.fn();
    const off = onLateWriteFailure(late);
    let resolve!: () => void;
    const write = new Promise<void>(r => {
      resolve = r;
    });
    await runWrite(write, 1, 1);
    resolve();
    await tick();
    expect(late).not.toHaveBeenCalled();
    off();
  });
});
