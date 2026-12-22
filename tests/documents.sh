#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
python3 tests/snapshots.py /usr/share/doc/{restic/html/search.html,python3-passlib/html/index.html,zlib1g-dev/examples/zlib_how.html,python3-pip/html/search.html,nano/nano.html,libsane-common/umax/sane-umax-config-doc.html,libjson-c5/README.html,base-passwd/users-and-groups.html,fontconfig/fontconfig-user.html,qemu-system-common/pr-helper.html,g++-15/NEWS.html,numba-doc/html/search.html}
