"""人物资料头像请求的共享错误，保留原有错误码和 HTTP 状态。"""
from .user_messages import UserFacingError


class FollowSourceError(UserFacingError, RuntimeError):
    """外部头像来源无法读取或解析。"""

    status_code = 500
