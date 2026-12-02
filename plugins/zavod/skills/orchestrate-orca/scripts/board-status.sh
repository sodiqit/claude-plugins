#!/usr/bin/env bash
set -euo pipefail

issue="${1:-}"
status="${2:-}"
if [ -z "$issue" ] || [ -z "$status" ]; then
  echo "board-status: usage: board-status.sh <issue number> <status name>" >&2
  exit 2
fi

boards="$(gh api graphql -F owner='{owner}' -F repo='{repo}' -F number="$issue" -f status="$status" -f query='
query($owner: String!, $repo: String!, $number: Int!, $status: String!) {
  repository(owner: $owner, name: $repo) {
    issue(number: $number) {
      url
      projectItems(first: 20) {
        nodes {
          project {
            number
            title
            owner { ... on Organization { login } ... on User { login } }
            field(name: "Status") {
              ... on ProjectV2SingleSelectField { options(names: [$status]) { id } }
            }
          }
        }
      }
    }
  }
}' --jq '.data.repository.issue as $issue
  | $issue.projectItems.nodes[].project
  | select((.field.options // []) | length > 0)
  | [$issue.url, (.number | tostring), .owner.login, .title] | @tsv')"

if [ -z "$boards" ]; then
  echo "board-status: #$issue is on no board with the status \"$status\""
  exit 0
fi

while IFS=$'\t' read -r url number owner title; do
  gh project item-edit "$number" --owner "$owner" --url "$url" --field "Status" --value "$status" >/dev/null
  echo "board-status: #$issue -> $status on \"$title\""
done <<<"$boards"
