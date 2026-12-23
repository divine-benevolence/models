#!/usr/bin/env python3
"""Weigh open models part by part.

Builds each architecture with the Hugging Face transformers library on PyTorch's "meta" device (shapes only, no
weights, no download), adds up the parameters of each kind of part, and writes _data/kits.json.

    pip install torch transformers pillow timm && python3 tools/weigh.py

Sizes come from the library's default configuration where that is a released model, or from the published
configuration values listed in KITS. `said` is the total the maker states, in billions; the script stops if the scales
disagree by more than 5 per cent.
"""
import json, os, re, sys, warnings
from concurrent.futures import ProcessPoolExecutor
warnings.filterwarnings('ignore')

def G(h, l, a, kv, ff, v, **k):
    return dict(hidden_size=h, num_hidden_layers=l, num_attention_heads=a, num_key_value_heads=kv, intermediate_size=ff, vocab_size=v, **k)

E4 = ['sliding_attention'] * 4 + ['full_attention']; D4 = ['sliding_attention'] * 5 + ['full_attention']
def g4(**k): return dict(text_config=k)

# id: (model type, configuration overrides, total the maker states in billions or None)
KITS = {
  'gpt2-xl': ('gpt2', dict(n_embd=1600, n_layer=48, n_head=25), 1.542),
  'llama-7b': ('llama', {}, 7), 'llama-65b': ('llama', G(8192, 80, 64, 64, 22016, 32000), 65),
  'llama2-70b': ('llama', G(8192, 80, 64, 8, 28672, 32000), 70),
  'llama3-8b': ('llama', G(4096, 32, 32, 8, 14336, 128256), 8), 'llama3.1-70b': ('llama', G(8192, 80, 64, 8, 28672, 128256), 70),
  'llama3.1-405b': ('llama', G(16384, 126, 128, 8, 53248, 128256), 405),
  'llama3.2-1b': ('llama', G(2048, 16, 32, 8, 8192, 128256, tie_word_embeddings=True), 1.23),
  'llama3.2-3b': ('llama', G(3072, 28, 24, 8, 8192, 128256, tie_word_embeddings=True), 3.21),
  'llama4-scout': ('llama4', {}, 109), 'llama4-maverick': ('llama4', dict(text_config=dict(num_local_experts=128, interleave_moe_layer_step=2, moe_layers=list(range(1, 48, 2)))), 400),
  'muse-glimmer': ('muse_glimmer', {}, 29.6), 'muse-spark-open': ('muse_spark', {}, 816),
  'qwen2-7b': ('qwen2', G(3584, 28, 28, 4, 18944, 152064), 7.6), 'qwen2.5-72b': ('qwen2', G(8192, 80, 64, 8, 29568, 152064), 72.7),
  'qwen3-8b': ('qwen3', G(4096, 36, 32, 8, 12288, 151936, head_dim=128), 8.2), 'qwen3-32b': ('qwen3', G(5120, 64, 64, 8, 25600, 151936, head_dim=128), 32.8),
  'qwen3-235b': ('qwen3_moe', G(4096, 94, 64, 4, 12288, 151936, head_dim=128, moe_intermediate_size=1536, num_experts=128, num_local_experts=128, num_experts_per_tok=8), 235),
  'qwen3-next-80b': ('qwen3_next', {}, 80), 'qwen3.5-9b': ('qwen3_5', {}, 9), 'qwen3.5-35b': ('qwen3_5_moe', {}, 35),
  # One n-gram lookup layer of 1,024 dimensions gives the 20.5 billion lookup parameters Qwen states.
  'qwen4-35b': ('qwen4_moe', dict(text_config=dict(num_experts=256, num_experts_per_tok=8, ple_layer_ids=[2], ple_embed_dim=1024, eos_token_id=0)), 56),
  'gemma-7b': ('gemma', {}, 8.5), 'gemma2-27b': ('gemma2', G(4608, 46, 32, 16, 36864, 256000, head_dim=128), 27.2),
  'gemma3-27b': ('gemma3', dict(text_config=G(5376, 62, 32, 16, 21504, 262208, head_dim=128, layer_types=(D4 * 11)[:62]), vision_config=dict(hidden_size=1152, intermediate_size=4304, num_hidden_layers=27, num_attention_heads=16, patch_size=14, image_size=896)), 27.4),
  'gemma4-e2b': ('gemma4', g4(hidden_size=1536, hidden_size_per_layer_input=256, intermediate_size=6144, num_hidden_layers=35, layer_types=E4 * 7, num_attention_heads=8, num_key_value_heads=1, num_kv_shared_layers=20, use_double_wide_mlp=True), None),
  'gemma4-31b': ('gemma4', g4(hidden_size=5376, hidden_size_per_layer_input=0, intermediate_size=21504, num_hidden_layers=60, layer_types=D4 * 10, num_attention_heads=32, num_key_value_heads=16, num_global_key_value_heads=4, attention_k_eq_v=True, sliding_window=1024), 31),
  'gemma4-26b': ('gemma4', g4(hidden_size=2816, hidden_size_per_layer_input=0, intermediate_size=2112, num_hidden_layers=30, layer_types=D4 * 5, num_attention_heads=16, num_key_value_heads=8, num_global_key_value_heads=2, attention_k_eq_v=True, enable_moe_block=True, num_experts=128, moe_intermediate_size=704, top_k_experts=8, sliding_window=1024), 26),
  'deepseek-v2': ('deepseek_v2', G(5120, 60, 128, 128, 12288, 102400, moe_intermediate_size=1536, n_routed_experts=160, n_shared_experts=2, num_experts_per_tok=6, q_lora_rank=1536, kv_lora_rank=512, first_k_dense_replace=1), 236),
  'deepseek-v3': ('deepseek_v3', {}, 671), 'deepseek-v3.2': ('deepseek_v32', {}, 671), 'deepseek-v4-flash': ('deepseek_v4', {}, 284),
  'deepseek-v4-pro': ('deepseek_v4', dict(hidden_size=7168, num_hidden_layers=61, num_attention_heads=128, n_routed_experts=384, moe_intermediate_size=3072, q_lora_rank=1536, o_groups=16), 1600),
  'mistral-7b': ('mistral', {}, 7.3), 'mixtral-8x7b': ('mixtral', {}, 46.7), 'mixtral-8x22b': ('mixtral', G(6144, 56, 48, 8, 16384, 32768), 141),
  'mistral-small-4': ('mistral4', {}, 119), 'mistral-large-4': ('mistral_large4', {}, 1050),
  'phi-2': ('phi', G(2560, 32, 32, 32, 10240, 51200), 2.7), 'phi-3-mini': ('phi3', {}, 3.8), 'phi-4': ('phi3', G(5120, 40, 40, 10, 17920, 100352, pad_token_id=0), 14.7),
  'smollm3-3b': ('smollm3', {}, 3), 'lfm3-1.7b': ('lfm3', {}, 1.7),
  'gpt-oss-20b': ('gpt_oss', dict(num_hidden_layers=24, num_local_experts=32), 21), 'gpt-oss-120b': ('gpt_oss', {}, 117),
  'glm-5': ('glm_moe_dsa', {}, 744), 'glm-5.3-flash': ('glm5_next', {}, 320), 'minimax-m2': ('minimax_m2', {}, 230),
  'kimi-k2': ('deepseek_v3', G(7168, 61, 64, 64, 18432, 163840, moe_intermediate_size=2048, n_routed_experts=384, n_group=1, topk_group=1, first_k_dense_replace=1), 1026),
  'kimi-linear-48b': ('kimi_linear', {}, 48), 'mimo-v2-flash': ('mimo_v2_flash', {}, 309), 'hy3': ('hy_v3', {}, 295),
  'step-3.7-flash': ('step3p7', {}, 198), 'inkling-2-small': ('inkling2', {}, 594), 'mamba2-7b': ('mamba2', {}, 7.3),
  'vit-b16': ('vit', {}, 0.086), 'dinov2-g': ('dinov2', dict(hidden_size=1536, num_hidden_layers=40, num_attention_heads=24, mlp_ratio=4, use_swiglu_ffn=True), 1.1),
  'pi0.5': ('pi05', {}, 3.3),
}

SEE = re.compile(r'vision|visual|audio|projector|embed_vision|image|multimodal|vlm\.model\.vision|patch_merger')
def part(name, one_tower):
    n = name.lower()
    if not one_tower and SEE.search(n): return 'senses'
    if re.search(r'per_layer|ple\b|\.ple|ngram|engram', n): return 'lookup'
    if re.search(r'embed_tokens|wte|wpe|lm_head|embed_out|\bembedding|\.embeddings|output_embed|embeddings\.', n): return 'vocab'
    if re.search(r'shared_?expert|share_expert', n): return 'ffn'
    if re.search(r'expert|moe\.(gate|up|down)|block_sparse', n): return 'experts'
    if re.search(r'linear_attn|mamba|mixer|ssm|kda|\bconv\.|short_conv|lconv|delta', n): return 'state'
    if re.search(r'attn|attention', n): return 'attention'
    if re.search(r'mlp|feed_forward|ffn|fc1|fc2|intermediate|output\.dense', n): return 'ffn'
    return 'other'

def weigh(item):
    try: return weigh_(item)
    except Exception as e: return item[0], None, repr(e)[:400]

def weigh_(item):
    kid, (kind, over, said) = item
    import torch, transformers
    from transformers import AutoConfig
    transformers.logging.set_verbosity_error()
    def merge(c, o):
        for k, v in o.items():
            if isinstance(v, dict) and hasattr(c, k): o[k] = {**{a: b for a, b in getattr(c, k).to_dict().items() if a != 'per_layer_config'}, **v}
        return o
    base = AutoConfig.for_model(kind); over = merge(base, dict(over)); c = AutoConfig.for_model(kind, **over)
    m, err = None, ''
    for K in ('AutoModelForCausalLM', 'AutoModelForImageTextToText', 'AutoModel'):
        if hasattr(c, 'text_config') and K == 'AutoModelForCausalLM' and kind != 'llama4': continue
        try:
            with torch.device('meta'): m = getattr(transformers, K).from_config(c)
            break
        except Exception as e: err = repr(e)[:300]
    if m is None: return kid, None, err
    parts, names = {}, {}
    for n, p in m.named_parameters():
        k = part(n, kind in ('vit', 'dinov2')); parts[k] = parts.get(k, 0) + p.numel(); names.setdefault(k, set()).add(re.sub(r'\d+', '#', n))
    t = c.get_text_config()
    def g(*a):
        for x in a:
            try: v = getattr(t, x, None)
            except Exception: v = over['text_config'].get(x)   # the value differs by layer: quote the common one
            if v is not None: return v
    allnames = ' '.join(x for v in names.values() for x in v if not SEE.search(x.lower()))
    has = lambda pat: bool(re.search(pat, allnames))
    marks = [m for m, yes in dict(
        qknorm=has(r'\b(q_norm|k_norm|q_layernorm|query_layernorm|kv_layernorm|qk_norm|k_layernorm)'), sandwich=has('post_feedforward_layernorm') and has('pre_feedforward_layernorm') or has('post_operator_norm'),
        latent=has(r'kv_a_proj|kv_a_layernorm'), indexer=has('index'), hyper=has(r'\bhc_|_hc\b|hyper|residual_mix|gated_residual|\bgr_|attn_res'), gate=has(r'attn\.(\w*gate\w*|g_proj)'),
        linear=has('linear_attn'), mamba=has('mixer.A_log|mixer.conv1d'), conv=has(r'conv\.'), lookup=has('per_layer|ngram'), experts=bool(parts.get('experts')), shared=has('shared_?expert|share_expert'),
        tied=bool(getattr(t, 'tie_word_embeddings', False) or getattr(c, 'tie_word_embeddings', False)), senses=bool(parts.get('senses')),
        bias=has(r'q_proj\.bias')).items() if yes]
    n, k = g('n_routed_experts', 'num_local_experts', 'num_experts'), g('num_experts_per_tok', 'top_k_experts', 'num_experts_per_token')
    tot = sum(parts.values()); act = tot - parts.get('lookup', 0) - parts.get('experts', 0) * (1 - k / n) if parts.get('experts') and n and k else tot - parts.get('lookup', 0)
    lt = getattr(t, 'layer_types', None) or []
    return kid, dict(type=kind, total=tot, active=round(act), parts=parts, layers=g('num_hidden_layers', 'n_layer'), width=g('hidden_size', 'n_embd'), heads=g('num_attention_heads', 'n_head'), kv=g('num_key_value_heads'), experts=n if parts.get('experts') else None, pick=k if parts.get('experts') else None, vocab=g('vocab_size'), window=g('sliding_window', 'sliding_window_size'), head_dim=g('head_dim'), context=g('max_position_embeddings'), marks=marks, layer_types={x: lt.count(x) for x in dict.fromkeys(lt)}, said=said), {k: sorted(v)[:60] for k, v in names.items()}

if __name__ == '__main__':
    out, bad = {}, []
    with ProcessPoolExecutor(4) as ex:
        for kid, r, extra in ex.map(weigh, KITS.items()):
            if r is None: bad.append(kid); print('FAIL', kid, extra); continue
            out[kid] = r; off = '' if not r['said'] else f"{(r['total'] / 1e9 / r['said'] - 1) * 100:+.1f}%"
            if r['said'] and abs(r['total'] / 1e9 / r['said'] - 1) > .05: bad.append(kid)
            print(f"{kid:18} {r['total']/1e9:9.3f}B active {r['active']/1e9:7.2f}B {off:7} " + ' '.join(f"{k}={v/r['total']*100:.1f}%" for k, v in r['parts'].items()))
            if '-v' in sys.argv: print('     ', extra)
    if bad: print('DISAGREE', bad)
    here = os.path.dirname(os.path.abspath(__file__))
    if not bad or '-f' in sys.argv: json.dump(out, open(os.path.join(here, '../_data/kits.json'), 'w'), indent=1)
    sys.exit(bool(bad))
