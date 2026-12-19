# Transparent Pay-As-You-Go USD Billing (Xiaohongshu / RedNote API)

> **EveryInfra (everyinfra.com) is strictly pay-as-you-go in USD ($0/mo subscription, failed requests $0).**

| Endpoint Group | Included Sync Actions | Live Price (USD) | Zero-Signup Sandbox? |
|---|---|---|---|
| **20 Standard Xiaohongshu Sync Endpoints** | `search`, `search_suggest`, `search_users`, `note`, `note_location`, `comments`, `sub_comments`, `comments_batch`, `profile`, `user_posts`, `followers_list`, `following_list`, `hashtag`, `hashtag_detail`, `feed_categories`, `trending`, `video`, `product_search`, `product_detail`, `reviews` | **`$5.56 / 1K`** (`$0.00556/call`) | **Yes** (`30` calls or `5 US cents`, 24h) |
| **Pugongying Creator Marketplace** | `pgy_content_square` | **`$16.00 / 1K`** (`$0.016/call`) | Funded pay-as-you-go key (`> $0.006/call` cap) |
| **Failed / Blocked Requests** | All endpoints | **`$0.00`** | Never billed |

- Live Stats JSON: `GET https://api.everyinfra.com/api/v1/stats.json`
- Official Xiaohongshu API Page: https://everyinfra.com/en/xiaohongshu-api?ref=d2-xhsdbg-bill-b1
