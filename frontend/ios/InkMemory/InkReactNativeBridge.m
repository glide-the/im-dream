// [Input] A visible React Native destination and the touch stream in its own UIKit hierarchy.
// [Output] One direct event after a committed left-edge swipe, scoped to the originating route.
// [Pos] Local UIKit view manager. InkRuntimeModule.m continues to own platform services.
// [Sync] 2026-12-19: Resolve the initial axis even when UIKit starts the pan with zero translation.
// [Sync] 2026-12-19: Use the existing compiled bridge slot for native back navigation.
#import <React/RCTTouchHandler.h>
#import <React/RCTView.h>
#import <React/RCTViewManager.h>
#import <UIKit/UIKit.h>
#import <math.h>

// Use the content edge: in landscape and in a page sheet, the physical screen edge
// can be outside the React root's safe area. No transparent view covers the controls.
@interface InkEdgeBackView : RCTView <UIGestureRecognizerDelegate>
@property (nonatomic, copy) NSString *backRoute;
@property (nonatomic, copy) RCTDirectEventBlock onEdgeBack;
@end

@implementation InkEdgeBackView {
  UIPanGestureRecognizer *_pan;
  NSString *_startingRoute;
  CGPoint _origin;
  CGSize _startingSize;
  CGFloat _peak;
}

- (instancetype)initWithFrame:(CGRect)frame
{
  if ((self = [super initWithFrame:frame])) {
    _pan = [[UIPanGestureRecognizer alloc] initWithTarget:self action:@selector(pan:)];
    _pan.delegate = self;
    _pan.maximumNumberOfTouches = 1;
    _pan.enabled = NO;
    [self addGestureRecognizer:_pan];
    [[NSNotificationCenter defaultCenter] addObserver:self selector:@selector(interrupted:)
                                                 name:UIApplicationWillResignActiveNotification object:nil];
  }
  return self;
}

- (void)interrupted:(NSNotification *)note
{
  _startingRoute = nil;
  _pan.enabled = NO;
  _pan.enabled = _backRoute.length > 0;
}

- (void)setBackRoute:(NSString *)route
{
  if ([_backRoute isEqualToString:route]) return;
  _backRoute = [route copy];
  [self interrupted:nil];
}

- (BOOL)gestureRecognizer:(UIGestureRecognizer *)recognizer shouldReceiveTouch:(UITouch *)touch
{
  _startingRoute = nil;
  if (recognizer.numberOfTouches > 0) return NO;
  CGPoint point = [touch locationInView:self];
  if (!_backRoute.length || touch.type != UITouchTypeDirect || point.x < 0 || point.x > 24) return NO;
  // An active detail always owns the gesture, even if it decides not to leave.
  for (UIView *view = touch.view; view && view != self; view = view.superview) {
    if ([view isKindOfClass:InkEdgeBackView.class] && ((InkEdgeBackView *)view).backRoute.length) return NO;
    if ([view isKindOfClass:UISlider.class]) return NO;
    if ([view conformsToProtocol:@protocol(UITextInput)]) {
      UITextRange *range = ((id<UITextInput>)view).selectedTextRange;
      if (range && !range.isEmpty) return NO;
    }
  }
  _startingRoute = _backRoute;
  _origin = point;
  _startingSize = self.bounds.size;
  _peak = 0;
  return YES;
}

- (BOOL)gestureRecognizerShouldBegin:(UIGestureRecognizer *)recognizer
{
  if (recognizer != _pan) return [super gestureRecognizerShouldBegin:recognizer];
  CGPoint delta = [_pan translationInView:self];
  // UIKit can zero the translation as recognition begins. Only use the
  // instantaneous direction here. A completed swipe still needs real travel.
  if (CGPointEqualToPoint(delta, CGPointZero)) delta = [_pan velocityInView:self];
  if (delta.x <= fabs(delta.y) * 1.5) _startingRoute = nil;
  return _startingRoute != nil;
}

// Scroll views wait only for an eligible edge touch. Wrong-axis motion fails at
// recognition, leaving the scroll view and its normal deceleration in charge.
- (BOOL)gestureRecognizer:(UIGestureRecognizer *)recognizer
    shouldBeRequiredToFailByGestureRecognizer:(UIGestureRecognizer *)other
{
  return recognizer == _pan && _startingRoute && [other.view isKindOfClass:UIScrollView.class] &&
         other == ((UIScrollView *)other.view).panGestureRecognizer;
}

// RN's root touch handler keeps tracking descendants even when UIKit cancels the
// native touch. Cancel the matching root's press before the edge drag can end.
- (void)cancelReactPress
{
  for (UIView *view = self; view; view = view.superview) {
    for (UIGestureRecognizer *gesture in view.gestureRecognizers) {
      if ([gesture isKindOfClass:RCTTouchHandler.class]) {
        [(RCTTouchHandler *)gesture cancel];
        return;
      }
    }
  }
}

- (void)pan:(UIPanGestureRecognizer *)pan
{
  if (pan.state == UIGestureRecognizerStateCancelled || pan.state == UIGestureRecognizerStateFailed) {
    _startingRoute = nil;
    return;
  }
  if (pan.state == UIGestureRecognizerStateBegan) [self cancelReactPress];
  CGPoint delta = [pan translationInView:self];
  _peak = MAX(_peak, delta.x);
  if (delta.x < _peak - 16 || fabs(delta.y) > delta.x || !CGSizeEqualToSize(_startingSize, self.bounds.size)) {
    _startingRoute = nil;
  }
  if (pan.state != UIGestureRecognizerStateEnded) return;
  NSString *route = _startingRoute;
  _startingRoute = nil;
  UIWindow *window = self.window;
  if (![route isEqualToString:_backRoute] || !self.onEdgeBack || !window || window.hidden ||
      window.windowScene.activationState != UISceneActivationStateForegroundActive) return;
  UIView *target = [window hitTest:[self convertPoint:_origin toView:window] withEvent:nil];
  if (![target isDescendantOfView:self]) return;
  CGFloat threshold = MIN(104, MAX(64, _startingSize.width * 0.24));
  CGFloat speed = [pan velocityInView:self].x;
  if (delta.x > fabs(delta.y) * 1.5 && speed > -100 &&
      (delta.x >= threshold || (delta.x >= 44 && speed >= 650))) {
    self.onEdgeBack(@{@"route": route});
  }
}
@end

@interface InkEdgeBackManager : RCTViewManager
@end

@implementation InkEdgeBackManager
RCT_EXPORT_MODULE(InkEdgeBack)
RCT_EXPORT_VIEW_PROPERTY(backRoute, NSString)
RCT_EXPORT_VIEW_PROPERTY(onEdgeBack, RCTDirectEventBlock)
- (UIView *)view { return [[InkEdgeBackView alloc] initWithFrame:CGRectZero]; }
@end
