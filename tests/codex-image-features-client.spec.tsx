// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CodexImageFeaturesSettings, requestCodexImageFeatures } from '../src/client/CodexImageFeaturesSettings.tsx'
import { en, zh } from '../src/client/locales.ts'
afterEach(cleanup)
const result = (imageGeneration = true, imageEditing = true, writable = true, imageOutputQuality = 'auto') => ({ ok: true, value: { imageGeneration, imageEditing, imageFeaturesWritable: writable, imageViewer: true, imageOutputQuality, imageOutputQualityWritable: writable } })
describe('Codex image tool availability controls', () => {
  it.each([en, zh])('loads and persists image generation/edit switches without invoking image tools', async copy => {
    let generation = true, editing = true
    const call = vi.fn(async (_channel: string, endpoint: string, payload: { imageGeneration?: boolean; imageEditing?: boolean }) => {
      if (endpoint.endsWith('/update')) { generation = payload.imageGeneration ?? generation; editing = payload.imageEditing ?? editing }
      return result(generation, editing)
    })
    render(<CodexImageFeaturesSettings rpc={{ call } as never} t={key => copy[key]} />)
    const generate = await screen.findByRole('switch', { name: copy.codexImageGeneration }) as HTMLInputElement
    const edit = screen.getByRole('switch', { name: copy.codexImageEditing }) as HTMLInputElement
    await waitFor(() => expect(generate.disabled).toBe(false))
    expect(generate.checked).toBe(true); expect(edit.checked).toBe(true)
    expect(screen.getByText(copy.codexImageFeaturesHint)).toBeTruthy()
    fireEvent.click(generate)
    await waitFor(() => expect(generate.disabled).toBe(false))
    expect(generate.checked).toBe(false); expect(edit.checked).toBe(true)
    expect(call).toHaveBeenLastCalledWith('/api', 'codex-subscription/preferences/update', { imageGeneration: false }, undefined)
    fireEvent.click(edit)
    await waitFor(() => expect(edit.disabled).toBe(false))
    expect(edit.checked).toBe(false)
    expect(call).toHaveBeenLastCalledWith('/api', 'codex-subscription/preferences/update', { imageEditing: false }, undefined)
    expect(call.mock.calls.map(args => args[1])).toEqual(['codex-subscription/preferences/status', 'codex-subscription/preferences/status', 'codex-subscription/preferences/update', 'codex-subscription/preferences/update'])
    expect(screen.getByText(copy.codexImageFeaturesSaved)).toBeTruthy()
  })
  it('shows read-only state and retains the previous switch value after a rejected write', async () => {
    const call = vi.fn(async (_ns, endpoint: string) => endpoint.endsWith('/update') ? { ok: false, error: { message: 'Host rejected setting' } } : result())
    render(<CodexImageFeaturesSettings rpc={{ call } as never} t={key => en[key]} />)
    const generation = await screen.findByRole('switch', { name: en.codexImageGeneration }) as HTMLInputElement
    await waitFor(() => expect(generation.disabled).toBe(false))
    fireEvent.click(generation)
    expect(await screen.findByText('Host rejected setting')).toBeTruthy()
    expect(generation.checked).toBe(true)
    const readonlyCall = vi.fn(async () => result(true, false, false))
    cleanup()
    render(<CodexImageFeaturesSettings rpc={{ call: readonlyCall } as never} t={key => en[key]} />)
    await screen.findAllByText(en.codexVerbosityReadOnly)
    expect((screen.getByRole('switch', { name: en.codexImageEditing }) as HTMLInputElement).disabled).toBe(true)
    expect((screen.getByRole('combobox', { name: en.codexImageOutputQuality }) as HTMLButtonElement).disabled).toBe(true)
    expect(readonlyCall).toHaveBeenCalledTimes(2)
  })
  it('saves output quality independently and retains the selection on remount', async () => {
    let quality = 'auto'
    const call = vi.fn(async (_ns, endpoint: string, patch: { imageOutputQuality?: string }) => {
      if (endpoint.endsWith('/update')) quality = patch.imageOutputQuality!
      return result(true, true, true, quality)
    })
    const view = () => <CodexImageFeaturesSettings rpc={{ call } as never} t={key => zh[key]} />
    const { unmount } = render(view())
    const select = screen.getByRole('combobox', { name: zh.codexImageOutputQuality }) as HTMLButtonElement
    await waitFor(() => expect(select.disabled).toBe(false))
    expect(select.value).toBe('auto')
    fireEvent.click(select)
    fireEvent.click(screen.getByRole('option', { name: zh.codexImageQualityHigh }))
    await screen.findByText(zh.codexImageOutputQualitySaved)
    expect(call).toHaveBeenLastCalledWith('/api', 'codex-subscription/preferences/update', { imageOutputQuality: 'high' }, undefined)
    unmount()
    render(view())
    await waitFor(() => expect((screen.getByRole('combobox') as HTMLButtonElement).value).toBe('high'))
  })
  it('rejects invalid patches and malformed acknowledgements', async () => {
    const call = vi.fn().mockResolvedValueOnce(result())
    await expect(requestCodexImageFeatures({ call } as never, {})).rejects.toThrow('Invalid Codex image settings')
    await expect(requestCodexImageFeatures({ call } as never, { imageGeneration: 'yes' as never })).rejects.toThrow('Invalid Codex image settings')
    const malformed = vi.fn().mockResolvedValueOnce({ ok: true, value: { imageGeneration: true, imageEditing: 'yes', imageFeaturesWritable: true } })
    await expect(requestCodexImageFeatures({ call: malformed } as never)).rejects.toThrow('Invalid Codex image settings response')
  })
})
