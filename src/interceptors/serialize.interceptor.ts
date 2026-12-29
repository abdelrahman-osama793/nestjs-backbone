import { CallHandler, ExecutionContext, NestInterceptor, UseInterceptors } from '@nestjs/common';
import { plainToClass } from 'class-transformer';
import { map, Observable } from 'rxjs';

// The ClassConstructor interface defines a constructor signature for a class. 
// It specifies that any class that implements this interface must have a constructor that takes any number of arguments and returns an object. 
// This is used to define the type of the DTO class that will be passed to the Serialize decorator and the SerializeInterceptor.
interface ClassConstructor {
  new (...args: any[]): {};
}

// The Serialize function is a custom decorator that applies the SerializeInterceptor to a route handler.
// It takes a DTO class as a parameter and returns a UseInterceptors decorator that applies the SerializeInterceptor with the provided DTO class.

export function Serialize(dto: ClassConstructor) {
  return UseInterceptors(new SerializeInterceptor(dto));
}

// The SerializeInterceptor class is a custom interceptor that implements the NestInterceptor interface.
// The intercept method is called for each incoming request and allows you to modify the request or response before it reaches the route handler or after it leaves the route handler.
export class SerializeInterceptor implements NestInterceptor {
  constructor(private readonly dto: ClassConstructor) {}

  intercept(context: ExecutionContext, handler: CallHandler): Observable<any> {
    // Here you can add any logic to modify the request before it reaches the route handler.

    return handler.handle().pipe(
      // Here you can add any logic to modify the response before it is sent back to the client.
      // For example, you could transform the response data, log information, or handle errors.
    
      map((data) => {
        // This is where you can modify the response data before it is sent back to the client.
        // For example, you could remove sensitive information, format the data, or add additional properties.

        // The plainToClass function from the class-transformer library is used to transform the response data into an instance of the UserDto class.
        return plainToClass(this.dto, data, {
          // The excludeExtraneousValues option is set to true, 
          // which means that any properties in the response data that are not defined in the UserDto class will be excluded from the final response.
          excludeExtraneousValues: true,
        });
      }),
    );
  }
}
